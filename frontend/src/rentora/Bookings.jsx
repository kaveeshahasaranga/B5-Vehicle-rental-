import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { initialVehicles } from '../data/vehiclesData';
import { initialServiceRecords } from '../data/maintenanceData';
import {
  initialInvoices,
  initialDeposits,
  formatLKR,
} from '../data/financeData';
import { useRental } from './context';
import { stamp } from './model';
import {
  approvalIssue,
  bookingPatch,
  duration,
  makeInvoice,
  vehicleIssue,
} from './reservations';
import { Button, Card, Field, Status, Table } from './UI';
import ReservationRequestPage from '../pages/ReservationRequestPage';
import BookingApproval from '../pages/BookingApproval';
import BookingCancellationChange from '../pages/BookingCancellationChange';
import AgreementVerificationPage from '../pages/AgreementVerificationPage';
import AgreementSignDownload from '../pages/AgreementSignDownload';
import PickupReturnInspectionPage from '../pages/PickupReturnInspectionPage';
import ConditionChecklistUpload from '../pages/ConditionChecklistUpload';
import ReturnInspection from '../pages/ReturnInspection';
import MileageFuelCharges from '../pages/MileageFuelCharges';

export default function Bookings({ create }) {
  const { db, user, can } = useRental();
  const [params] = useSearchParams();
  const list = user.cid ? '/my-bookings' : '/bookings';
  const rows = db.reservations.filter((r) => !user.cid || r.cid === user.cid);
  const selected = rows.find((r) => r.id === params.get('id'));
  if (create) return <ReservationRequestPage />;
  if (selected)
    return (
      <Details
        key={selected.id}
        record={selected}
        list={list}
        view={params.get('view')}
      />
    );
  return (
    <Table
      search="Search by customer, booking or vehicle…"
      filter={4}
      download="reservations"
      action={
        (user.cid || can('Bookings', 'Manage')) && (
          <Button to="/reserve">New reservation</Button>
        )
      }
      columns={[
        'Booking',
        'Customer',
        'Vehicle',
        'Pickup',
        'Status',
        'Total',
        'Actions',
      ]}
      empty="No matching reservations."
      rows={rows.map((r) => {
        const values = [
          r.id,
          r.customer.fullName,
          r.vehicle,
          r.pickupDate?.replace('T', ' '),
          r.status,
          formatLKR(r.estimatedTotal),
        ];
        return {
          values,
          cells: [
            ...values,
            <Link to={list + '?id=' + encodeURIComponent(r.id)}>Open</Link>,
          ],
        };
      })}
    />
  );
}

function Details({ record: r, list, view }) {
  const { db, user, save, can, notify } = useRental();
  const go = useNavigate();
  const staff = !user.cid && can('Bookings', 'Manage');
  const pending = ['Pending Approval', 'Pending'].includes(r.status);
  const customer = db.users.find((u) => u.cid && u.cid === r.cid);
  const vehicles = db.vehicles || initialVehicles;
  const vehicle = vehicles.find((v) => v.id === r.vehicleId);
  const url = list + '?id=' + encodeURIComponent(r.id);
  const services = db.serviceRecords || initialServiceRecords;
  const datesIssue = (end) =>
    vehicleIssue(vehicle, r.pickupDate, end, db.reservations, services, r.id);
  const verification = approvalIssue(customer, db.policy, r);
  const unavailable = datesIssue(r.returnDate);
  const editable =
    (staff || user.cid) && (pending || r.status === 'Approved') && !r.signed;
  const paid = (db.deposits || initialDeposits).some(
    (d) => d.bookingId === r.id && d.status === 'Paid' && d.amount >= r.deposit,
  );
  const needsDeposit =
    db.policy.deposit === 'Required' && r.deposit > 0 && !paid;
  const invoice = (db.invoices || initialInvoices).find(
    (i) => i.bookingId === r.id,
  );
  const canBill = can('Finance', 'Create') && can('Finance');
  function update(changes, action, patch = {}, destination = url) {
    const changeset = bookingPatch(db, r, changes, user.name, action);
    if (!save({ ...changeset, ...patch }, 'Bookings', action, r.id))
      return false;
    notify(action);
    go(destination, { replace: true });
    return true;
  }
  function modify({ newReturnDate, returnBranch }) {
    const returnDate = newReturnDate + 'T' + r.returnDate.slice(11, 16);
    const error = datesIssue(returnDate);
    if (error) {
      notify(error);
      return false;
    }
    if (!Number.isFinite(r.dailyRate)) {
      notify('Legacy reservation needs a new quote. Cancel and rebook.');
      return false;
    }
    const rentalDays = duration(r.pickupDate, returnDate);
    return update(
      {
        returnDate,
        returnBranch,
        rentalDays,
        estimatedTotal:
          rentalDays * (Number(r.dailyRate) + Number(r.extraRate || 0)),
        status: 'Pending Approval',
      },
      'Booking changed',
    );
  }
  function decide({ decision, rejectionReason, decisionNotes }) {
    const approved = decision === 'approved';
    if (approved && (verification || unavailable)) return false;
    return update(
      {
        status: approved ? 'Approved' : 'Rejected',
        rejectionReason,
        decisionNotes,
        decidedBy: user.name,
        decidedAt: stamp(),
      },
      approved ? 'Booking approved' : 'Booking rejected',
    );
  }
  function pickup(id, mode, details) {
    if (
      mode !== 'pickup' ||
      verification ||
      unavailable ||
      needsDeposit ||
      !r.signed
    )
      return false;
    if (!Number.isFinite(details.odometer) || details.odometer < odometer) {
      notify('Check pickup odometer.');
      return false;
    }
    return update({ pickup: details, status: 'Active' }, 'Vehicle collected', {
      vehicles: vehicles.map((v) =>
        v.id === r.vehicleId
          ? { ...v, status: 'Rented', odometer: details.odometer + ' km' }
          : v,
      ),
    });
  }
  function complete(summary) {
    const settlement = {
      bookingRef: r.id,
      vehicle: r.vehicle,
      customerName: r.customer.fullName,
      totalDistanceKm: summary.distanceDriven,
      includedKm: r.rentalDays * 250,
      extraKmRate: 45,
      fuelShortfallLiters: summary.fuelCharge / 300,
      fuelRatePerLiter: 300,
      returnedFuelPct: parseInt(summary.fuelSelection),
      pickupFuelPct: parseInt(r.pickup.fuel),
      depositHold: paid ? r.deposit : 0,
      lateReturnOrCleaningFee: summary.cleaningAndLateTotal,
      lateReturnNote:
        [
          summary.interiorDeepClean && 'Cleaning',
          summary.lateReturnFee && 'Late return',
        ]
          .filter(Boolean)
          .join(', ') || 'None',
    };
    return update(
      { returnCheck: summary, status: 'Completed', settlement },
      'Vehicle returned',
      {
        vehicles: vehicles.map((v) =>
          v.id === r.vehicleId
            ? {
                ...v,
                status:
                  summary.noExteriorDamage && summary.keysAndSpareReturned
                    ? 'Available'
                    : 'In maintenance',
                branch: r.returnBranch,
                odometer: summary.returnOdometer + ' km',
                fuelLevel: settlement.returnedFuelPct + '%',
              }
            : v,
        ),
      },
    );
  }
  function post(charges) {
    if (!canBill || invoice || !r.settlement) return false;
    const next = makeInvoice(r, charges);
    return update(
      { invoiceId: next.id },
      'Invoice created',
      { invoices: [next, ...(db.invoices || initialInvoices)] },
      '/invoices?booking=' + r.id,
    );
  }
  const odometer =
    parseInt(String(vehicle?.odometer || '0').replaceAll(',', '')) || 0;
  const pickupFuel = r.pickup?.fuel ? parseInt(r.pickup.fuel) : 100;
  const fuelOptions = [100, 75, 50, 25, 0].map((percent) => {
    const shortfallCharge = Math.max(0, pickupFuel - percent) * 0.6 * 300;
    return {
      label: percent + '% · ' + formatLKR(shortfallCharge),
      shortfallCharge,
    };
  });
  return (
    <div className="space-y-5">
      <div className="r-card p-5 space-y-3">
        <div className="flex gap-3 items-center flex-wrap">
          <Link to={list}>← All bookings</Link>
          <strong>{r.id}</strong>
          <Status>{r.status}</Status>
        </div>
        <h2>
          {r.vehicle} · {r.plate} · {formatLKR(r.estimatedTotal)}
        </h2>
        <p>
          {r.customer.fullName} · {r.customer.email}
        </p>
        <p>
          {r.pickupBranch} {r.pickupDate?.replace('T', ' ')} → {r.returnBranch}{' '}
          {r.returnDate?.replace('T', ' ')}
        </p>
        <p>
          {r.rentalDays} day(s) · {r.addOns?.join(', ') || 'No extras'} ·
          Deposit {formatLKR(r.deposit || 0)}
        </p>
        {r.rejectionReason && (
          <p>
            {r.rejectionReason} {r.decisionNotes}
          </p>
        )}
        {r.cancellationReason && <p>{r.cancellationReason}</p>}
        {r.history?.length > 0 && (
          <details>
            <summary className="cursor-pointer">Status history</summary>
            {r.history.map((event, index) => (
              <p key={index}>
                {event.time} · {event.action} · {event.actor}
              </p>
            ))}
          </details>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {editable && (
            <Button
              secondary
              to={view === 'change' ? url : url + '&view=change'}
            >
              {view === 'change' ? 'Back to booking' : 'Change or cancel'}
            </Button>
          )}
          {can('Documents') && customer && (
            <Button secondary to={'/documents/' + r.cid}>
              Review documents
            </Button>
          )}
          {user.cid && verification && (
            <Button to="/profile/upload">Upload license</Button>
          )}
          {invoice && can('Finance') && (
            <Button to={'/invoices?booking=' + r.id}>View invoice</Button>
          )}
        </div>
      </div>
      {(pending || r.status === 'Approved') &&
        (verification || unavailable) && (
          <p className="r-error" role="alert">
            {verification || unavailable}
          </p>
        )}
      {view === 'change' && editable ? (
        <BookingCancellationChange
          bookingCode={r.id}
          defaultReturnDate={r.returnDate.slice(0, 10)}
          defaultBranch={r.returnBranch}
          branches={db.branches
            .filter((b) => b.status === 'Active')
            .map((b) => b.name)}
          policyText={
            'Cancellation notice period: ' +
            db.policy.notice +
            ' hours. Contact the branch for deposit refunds.'
          }
          onSubmitChange={modify}
          onConfirmCancel={({ cancellationReason }) =>
            update(
              { status: 'Cancelled', cancellationReason },
              'Booking cancelled',
            )
          }
        />
      ) : (
        pending &&
        staff && (
          <BookingApproval
            request={{
              requestId: r.id,
              customerName: r.customer.fullName,
              totalLabel: formatLKR(r.estimatedTotal),
              vehicleAvailability: {
                vehicle: r.vehicle,
                status: unavailable ? 'Unavailable' : 'Available',
                note: unavailable || 'No conflicts',
              },
              customerEligibility: {
                licenseExpiry: customer?.expiry || 'Unknown',
                note: verification || 'Verified and eligible',
              },
              blocked: !!(verification || unavailable),
            }}
            onDecision={decide}
          />
        )
      )}
      {r.status === 'Approved' &&
        !verification &&
        !unavailable &&
        (staff || user.cid) &&
        !r.signed &&
        view !== 'change' && (
          <AgreementVerificationPage
            booking={r}
            onSign={(signature) =>
              update(
                {
                  signed: true,
                  signedAt: stamp(),
                  signature,
                  signedBy: r.customer.fullName,
                },
                'Agreement signed',
              )
            }
          />
        )}
      {r.signed && <AgreementSignDownload booking={r} />}
      {staff &&
        r.signed &&
        r.status === 'Approved' &&
        !verification &&
        !unavailable &&
        (needsDeposit ? (
          <div className="r-card p-4">
            Collect the refundable deposit before pickup.{' '}
            {canBill && (
              <Button to={'/deposits?booking=' + r.id}>Collect deposit</Button>
            )}
          </div>
        ) : (
          <PickupReturnInspectionPage
            reservations={[r]}
            initialOdometer={odometer}
            onSaveInspection={pickup}
          />
        ))}
      {staff && r.status === 'Active' && r.pickup && (
        <>
          <details>
            <summary className="cursor-pointer">Condition checklist</summary>
            <ConditionChecklistUpload
              initialChecklist={r.report?.checklist}
              initialSlots={r.report?.slots}
              onSaveReport={(report) =>
                update({ report }, 'Condition report saved')
              }
            />
          </details>
          <ReturnInspection
            data={{
              bookingRef: r.id,
              vehicle: r.vehicle,
              customerName: r.customer.fullName,
              pickupOdometer: r.pickup.odometer,
              defaultReturnOdometer: r.pickup.odometer,
              includedKm: r.rentalDays * 250,
              ratePerExtraKm: 45,
              depositHold: paid ? r.deposit : 0,
              fuelOptions,
            }}
            onCompleteReturn={complete}
          />
        </>
      )}
      {staff && r.status === 'Completed' && r.settlement && !invoice && (
        <MileageFuelCharges
          settlement={r.settlement}
          onPostInvoice={canBill ? post : null}
        />
      )}
      {user.cid && r.status === 'Completed' && !r.review && (
        <Card
          title="Rate this rental"
          submit="Submit review"
          onSave={({ rating, review }) =>
            update(
              {
                rating: Number(rating),
                review,
                reviewStatus: 'Pending Review',
              },
              'Review submitted',
            )
          }
        >
          <Field name="rating" label="Stars" options={[5, 4, 3, 2, 1]} />
          <Field
            name="review"
            label="Review"
            type="textarea"
            maxLength={1200}
          />
        </Card>
      )}
      {r.review && (
        <div className="r-card p-5">
          <strong>
            {r.rating} / 5 · {r.reviewStatus}
          </strong>
          <p>{r.review}</p>
          {staff &&
            ['Hidden', 'Published'].map((status) => (
              <Button
                key={status}
                secondary
                onClick={() =>
                  update({ reviewStatus: status }, 'Review ' + status)
                }
              >
                {status === 'Hidden' ? 'Hide' : 'Publish'}
              </Button>
            ))}
        </div>
      )}
    </div>
  );
}
