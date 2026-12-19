import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import VehicleList from './pages/VehicleList';
import VehicleDetails from './pages/VehicleDetails';
import VehicleForm from './pages/VehicleForm';
import VehiclePhotos from './pages/VehiclePhotos';
import VehicleCategories from './pages/VehicleCategories';
import AvailabilityStatus from './pages/AvailabilityStatus';
import VehicleSearch from './pages/VehicleSearch';
import RentalDateLocation from './pages/RentalDateLocation';
import RentalRates from './pages/RentalRates';
import DeactivateVehicleModal from './components/DeactivateVehicleModal';
import AddOnManagement from './pages/AddOnManagement';
import MaintenanceDashboard from './pages/MaintenanceDashboard';
import ScheduleMaintenance from './pages/ScheduleMaintenance';
import ServiceRecord from './pages/ServiceRecord';
import MaintenanceHistory from './pages/MaintenanceHistory';
import VehicleCondition from './pages/VehicleCondition';
import ReservationRequestPage from './pages/ReservationRequestPage';
import ReservationsListPage from './pages/ReservationsListPage';
import AgreementVerificationPage from './pages/AgreementVerificationPage';
import LicenseVerificationPage from './pages/LicenseVerificationPage';
import PickupReturnInspectionPage from './pages/PickupReturnInspectionPage';
import CustomerReviewsPage from './pages/CustomerReviewsPage';
import { initialVehicles } from './data/vehiclesData';
import { initialServiceRecords } from './data/maintenanceData';

const RESERVATIONS_STORAGE_KEY = 'binodya_reservations_v1';

const SEED_RESERVATIONS = [
  {
    id: 'RES-8845',
    refLabel: '#RES-8845',
    vehicle: 'Toyota RAV4 Hybrid',
    plate: 'WP CAB-4821',
    pickupBranch: 'Colombo Airport Branch (BIA)',
    returnBranch: 'Colombo Airport Branch (BIA)',
    pickupDate: 'Dec 10, 09:00 AM',
    returnDate: 'Dec 14, 09:00 AM',
    datesLabel: 'Dec 10–14',
    rentalDays: 4,
    mileageCap: '1,000 km cap',
    dailyRate: 85,
    addOns: ['Child Safety Seat', 'Full Collision Waiver'],
    addOnsDetail: [
      { label: 'Child Safety Seat (4 days)', price: 48 },
      { label: 'Full Collision Waiver', price: 60 },
    ],
    customer: {
      fullName: 'Kasun Perera',
      subNote: 'License Verified',
      nic: '941820415V',
      email: 'kasun.perera@mail.lk',
      phone: '+94 77 482 1904',
      licenseNumber: 'B4829104',
      licenseValidUntil: 'Aug 2029',
    },
    estimatedTotal: 448,
    status: 'Pending',
    licenseVerified: true,
    licenseStatus: 'Verified',
    signed: false,
    rating: 5,
    review: 'Smooth pickup and clean car.',
  },
];

export default function App() {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [serviceRecords, setServiceRecords] = useState(initialServiceRecords);
  const [selectedServiceRecord, setSelectedServiceRecord] = useState(initialServiceRecords[2]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [page, setPage] = useState({ type: 'list' });
  const [activeMenu, setActiveMenu] = useState('Vehicles');
  const [deactivationTarget, setDeactivationTarget] = useState(null);
  const [publicPage, setPublicPage] = useState(() => window.location.hash.replace('#', '') || '');

  const [reservations, setReservations] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(RESERVATIONS_STORAGE_KEY) || 'null');
      return Array.isArray(saved) && saved.length > 0 ? saved : SEED_RESERVATIONS;
    } catch {
      return SEED_RESERVATIONS;
    }
  });
  const [selectedReservationId, setSelectedReservationId] = useState(null);

  useEffect(() => {
    localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    const handleHashChange = () => setPublicPage(window.location.hash.replace('#', '') || '');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigatePublic = (destination) => {
    window.location.hash = destination;
  };

  if (publicPage === 'search' || publicPage === 'rental') {
    return publicPage === 'rental' ? (
      <RentalDateLocation onNavigate={navigatePublic} />
    ) : (
      <VehicleSearch vehicles={vehicles} onNavigate={navigatePublic} />
    );
  }

  const openVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setPage({ type: 'details', vehicle });
  };

  const saveVehicle = (vehicle) => {
    if (vehicle.id) {
      setVehicles((current) => current.map((item) => (item.id === vehicle.id ? vehicle : item)));
      setSelectedVehicle(vehicle);
      setPage({ type: 'details', vehicle });
    } else {
      const nextNumber = 1001 + vehicles.length;
      const saved = {
        ...vehicle,
        id: `V-${nextNumber}`,
        transmission: vehicle.fullTransmission === 'Automatic' ? 'Auto' : 'Manual',
        dailyRate: 6500,
        weeklyRate: 39000,
        monthlyRate: 150000,
        deposit: 25000,
        nextBooking: 'None',
        nextService: 'Not scheduled',
        condition: 'Good',
        luggage: '2 bags',
      };
      setVehicles((current) => [...current, saved]);
      setSelectedVehicle(saved);
      setPage({ type: 'details', vehicle: saved });
    }
  };

  const deactivateVehicle = ({ reason, effectiveDate }) => {
    const updatedVehicle = {
      ...deactivationTarget,
      status: 'Inactive',
      deactivationReason: reason,
      deactivatedFrom: effectiveDate,
    };
    setVehicles((current) =>
      current.map((vehicle) => (vehicle.id === updatedVehicle.id ? updatedVehicle : vehicle))
    );
    if (selectedVehicle?.id === updatedVehicle.id) {
      setSelectedVehicle(updatedVehicle);
      setPage({ type: 'details', vehicle: updatedVehicle });
    }
    setDeactivationTarget(null);
  };

  const updateCategoryRates = (rate) => {
    setVehicles((current) =>
      current.map((vehicle) =>
        vehicle.category === rate.category
          ? {
              ...vehicle,
              dailyRate: rate.daily,
              weeklyRate: rate.weekly,
              monthlyRate: rate.monthly,
              deposit: rate.deposit,
            }
          : vehicle
      )
    );
  };

  const scheduleMaintenance = (details) => {
    const record = {
      id: `SR-${String(232 + serviceRecords.length - initialServiceRecords.length).padStart(4, '0')}`,
      vehicleName: details.vehicle.name,
      plate: details.vehicle.plate,
      service: details.serviceType,
      date: details.startDate,
      cost: details.estimatedCost,
      status: 'Scheduled',
      odometer: details.odometer,
      provider: details.provider,
      invoice: '',
      workDescription: details.notes,
      parts: [],
      priority: details.priority,
      expectedReturn: details.expectedReturn,
      assignedTo: details.assignedTo,
    };
    setServiceRecords((current) => [record, ...current]);
    setVehicles((current) =>
      current.map((vehicle) =>
        vehicle.id === details.vehicle.id ? { ...vehicle, status: 'In maintenance' } : vehicle
      )
    );
    setSelectedServiceRecord(record);
    setPage({ type: 'maintenance' });
  };

  const saveServiceRecord = (record) => {
    setServiceRecords((current) =>
      current.some((entry) => entry.id === record.id)
        ? current.map((entry) => (entry.id === record.id ? record : entry))
        : [record, ...current]
    );
    setVehicles((current) =>
      current.map((vehicle) =>
        vehicle.plate === record.plate
          ? {
              ...vehicle,
              status: record.status === 'Completed' ? record.vehicleStatus : 'In maintenance',
              nextService: record.nextService,
            }
          : vehicle
      )
    );
    setSelectedServiceRecord(record);
    setPage({ type: 'maintenance' });
  };

  const saveInspection = (vehicle) => {
    setVehicles((current) => current.map((entry) => (entry.id === vehicle.id ? vehicle : entry)));
    setSelectedVehicle(vehicle);
    setPage({ type: 'details', vehicle });
  };

  const handleAddReservation = (record) => {
    setReservations((prev) => [record, ...prev]);
    setSelectedReservationId(record.id);
  };

  const updateReservationStatus = (id, status) => {
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const toggleLicenseCheck = (id, forceValue) => {
    setReservations((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextVerified = typeof forceValue === 'boolean' ? forceValue : !r.licenseVerified;
        return {
          ...r,
          licenseVerified: nextVerified,
          licenseStatus: nextVerified ? 'Verified' : 'Pending',
        };
      })
    );
  };

  const rejectLicenseCheck = (id) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, licenseVerified: false, licenseStatus: 'Rejected' } : r
      )
    );
  };

  const signAgreement = (id, signerName) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              signed: true,
              signedBy: signerName || r.customer?.fullName,
              signedAt: new Date().toISOString(),
              status: 'Approved',
            }
          : r
      )
    );
  };

  const handleSaveInspection = (id, mode, payload) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              [mode === 'pickup' ? 'pickup' : 'returnCheck']: payload,
              status: mode === 'pickup' ? 'Active' : 'Completed',
            }
          : r
      )
    );
  };

  const handleAddReview = (id, rating, review) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, rating, review, reviewStatus: 'Pending Review' } : r
      )
    );
  };

  const pageTitle =
    page.type === 'form'
      ? page.vehicle
        ? 'Edit Vehicle'
        : 'Add Vehicle'
      : page.type === 'photos'
        ? 'Vehicle Photo Upload'
        : page.type === 'categories'
          ? 'Vehicle Categories'
          : page.type === 'availability'
            ? 'Availability & Status'
            : page.type === 'pricing'
              ? 'Rental Rates & Pricing'
              : page.type === 'addOns'
                ? 'Add-On Management'
                : page.type === 'maintenance'
                  ? 'Maintenance Dashboard'
                  : page.type === 'scheduleMaintenance'
                    ? 'Schedule Maintenance'
                    : page.type === 'serviceRecord'
                      ? 'Service Record'
                      : page.type === 'maintenanceHistory'
                        ? 'Maintenance History'
                        : page.type === 'vehicleCondition'
                          ? 'Vehicle Condition'
                          : page.type === 'reservationRequest'
                            ? 'Reservation Request & Add-On Summary'
                            : page.type === 'reservationsList'
                              ? 'Reservation & Booking Management'
                              : page.type === 'agreements'
                                ? 'Rental Agreements'
                                : page.type === 'licenseCheck'
                                  ? 'Customer Identity & Driving License Verification'
                                  : page.type === 'pickupReturn'
                                    ? 'Vehicle Pickup Inspection'
                                    : page.type === 'customerReviews'
                                      ? 'Customer Feedback, Ratings & Reviews'
                                      : selectedVehicle
                                        ? 'Vehicle Details'
                                        : 'Vehicle List';

  const moduleTabs = [
    { id: 'reservationRequest', label: 'New Reservation' },
    { id: 'reservationsList', label: `Bookings (${reservations.length})` },
    { id: 'agreements', label: 'Agreements' },
    { id: 'licenseCheck', label: 'ID & License Check' },
    { id: 'pickupReturn', label: 'Pickup & Return' },
    { id: 'customerReviews', label: 'Reviews' },
  ];

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar
        activeMenu={activeMenu}
        onSelectMenu={(menu) => {
          setActiveMenu(menu);
          setSelectedVehicle(null);
          if (menu === 'Categories') setPage({ type: 'categories' });
          else if (menu === 'Availability') setPage({ type: 'availability' });
          else if (menu === 'Pricing & rates') setPage({ type: 'pricing' });
          else if (menu === 'Add-ons') setPage({ type: 'addOns' });
          else if (menu === 'Maintenance') setPage({ type: 'maintenance' });
          else if (menu === 'Reservations') setPage({ type: 'reservationsList' });
          else if (menu === 'Rental Agreements') setPage({ type: 'agreements' });
          else if (menu === 'Pickup & Return') setPage({ type: 'pickupReturn' });
          else if (menu === 'ID & License Check') setPage({ type: 'licenseCheck' });
          else if (menu === 'Customer Reviews') setPage({ type: 'customerReviews' });
          else setPage({ type: 'list' });
        }}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={pageTitle} />

        <div className="bg-white border-b border-[#E2E8F0] px-6 py-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveMenu('Vehicles');
              setPage({ type: 'list' });
            }}
            className="px-3 py-1.5 rounded-md text-xs font-medium border border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
          >
            Fleet List
          </button>
          {moduleTabs.map((tab) => {
            const active = page.type === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveMenu(tab.label);
                  setPage({ type: tab.id });
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0] hover:bg-[#F1F5F9]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <main className="flex-1 p-6">
          {page.type === 'reservationRequest' ? (
            <ReservationRequestPage
              onSubmitted={handleAddReservation}
              onGoToList={() => setPage({ type: 'reservationsList' })}
            />
          ) : page.type === 'reservationsList' ? (
            <ReservationsListPage
              reservations={reservations}
              onUpdateStatus={updateReservationStatus}
              onOpenRequest={() => setPage({ type: 'reservationRequest' })}
              onSelectForAgreement={(id) => {
                setSelectedReservationId(id);
                setPage({ type: 'agreements' });
              }}
            />
          ) : page.type === 'agreements' ? (
            <AgreementVerificationPage
              reservations={reservations}
              selectedReservationId={selectedReservationId}
              onToggleLicense={toggleLicenseCheck}
              onSignAgreement={signAgreement}
            />
          ) : page.type === 'licenseCheck' ? (
            <LicenseVerificationPage
              reservations={reservations}
              onVerifyLicense={toggleLicenseCheck}
              onRejectLicense={rejectLicenseCheck}
            />
          ) : page.type === 'pickupReturn' ? (
            <PickupReturnInspectionPage
              reservations={reservations}
              selectedReservationId={selectedReservationId}
              onSaveInspection={handleSaveInspection}
            />
          ) : page.type === 'customerReviews' ? (
            <CustomerReviewsPage
              reservations={reservations}
              onAddReview={handleAddReview}
            />
          ) : page.type === 'form' ? (
            <VehicleForm
              vehicle={page.vehicle}
              onCancel={() =>
                setPage(selectedVehicle ? { type: 'details', vehicle: selectedVehicle } : { type: 'list' })
              }
              onSave={saveVehicle}
            />
          ) : page.type === 'photos' ? (
            <VehiclePhotos
              vehicle={page.vehicle}
              onBack={() => setPage({ type: 'details', vehicle: page.vehicle })}
            />
          ) : page.type === 'categories' ? (
            <VehicleCategories />
          ) : page.type === 'availability' ? (
            <AvailabilityStatus />
          ) : page.type === 'pricing' ? (
            <RentalRates onRatesChange={updateCategoryRates} />
          ) : page.type === 'addOns' ? (
            <AddOnManagement />
          ) : page.type === 'maintenance' ? (
            <MaintenanceDashboard
              vehicles={vehicles}
              records={serviceRecords}
              onSchedule={() => setPage({ type: 'scheduleMaintenance' })}
              onHistory={() => setPage({ type: 'maintenanceHistory' })}
              onServiceRecord={(record) => {
                setSelectedServiceRecord(record || serviceRecords[0]);
                setPage({ type: 'serviceRecord' });
              }}
            />
          ) : page.type === 'maintenanceHistory' ? (
            <MaintenanceHistory
              vehicles={vehicles}
              onBack={() => setPage({ type: 'maintenance' })}
              onViewRecord={(record) => {
                setSelectedServiceRecord(record);
                setPage({ type: 'serviceRecord' });
              }}
            />
          ) : page.type === 'scheduleMaintenance' ? (
            <ScheduleMaintenance
              vehicles={vehicles}
              onCancel={() => setPage({ type: 'maintenance' })}
              onSave={scheduleMaintenance}
            />
          ) : page.type === 'serviceRecord' ? (
            <ServiceRecord
              record={selectedServiceRecord}
              onCancel={() => setPage({ type: 'maintenance' })}
              onSave={saveServiceRecord}
            />
          ) : page.type === 'vehicleCondition' && selectedVehicle ? (
            <VehicleCondition
              vehicle={selectedVehicle}
              onCancel={() => setPage({ type: 'details', vehicle: selectedVehicle })}
              onSave={saveInspection}
            />
          ) : page.type === 'details' && selectedVehicle ? (
            <VehicleDetails
              vehicle={selectedVehicle}
              onBack={() => {
                setSelectedVehicle(null);
                setPage({ type: 'list' });
              }}
              onEdit={() => setPage({ type: 'form', vehicle: selectedVehicle })}
              onManagePhotos={() => setPage({ type: 'photos', vehicle: selectedVehicle })}
              onDeactivate={setDeactivationTarget}
              onCondition={() => setPage({ type: 'vehicleCondition' })}
            />
          ) : (
            <VehicleList
              vehicles={vehicles}
              onSelectVehicle={openVehicle}
              onAddVehicle={() => {
                setSelectedVehicle(null);
                setPage({ type: 'form' });
              }}
              onEditVehicle={(vehicle) => {
                setSelectedVehicle(vehicle);
                setPage({ type: 'form', vehicle });
              }}
              onDeactivateVehicle={setDeactivationTarget}
            />
          )}
        </main>
      </div>

      {deactivationTarget && (
        <DeactivateVehicleModal
          vehicle={deactivationTarget}
          onCancel={() => setDeactivationTarget(null)}
          onConfirm={deactivateVehicle}
        />
      )}
    </div>
  );
}