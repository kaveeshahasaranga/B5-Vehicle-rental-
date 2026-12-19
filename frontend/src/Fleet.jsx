import { useNavigate, useSearchParams } from 'react-router-dom';
import { useRental } from './rentora/context';
import { vehicleIssue, overlaps } from './rentora/reservations';
import { today } from './rentora/model';
import { useState } from 'react';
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
import { initialVehicles } from './data/vehiclesData';
import { initialServiceRecords } from './data/maintenanceData';

export default function Fleet({ publicPage }) {
  const { db, save, can, user, logout, notify } = useRental();
  const vehicles = db.vehicles || initialVehicles;
  const serviceRecords = db.serviceRecords || initialServiceRecords;
  const [selectedServiceRecord, setSelectedServiceRecord] = useState(
    serviceRecords[2] || serviceRecords[0],
  );
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [page, setPage] = useState({ type: 'list' });
  const [activeMenu, setActiveMenu] = useState('Vehicles');
  const [deactivationTarget, setDeactivationTarget] = useState(null);
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const navigatePublic = (destination, values = {}) =>
    navigate(
      '/' +
        destination +
        '?' +
        new URLSearchParams({ ...Object.fromEntries(params), ...values }),
    );
  const trip = Object.fromEntries(params);
  if (publicPage === 'search' || publicPage === 'rental') {
    return publicPage === 'rental' ? (
      <RentalDateLocation
        branches={db.branches
          .filter((b) => b.status === 'Active')
          .map((b) => b.name)}
        trip={trip}
        onNavigate={navigatePublic}
      />
    ) : (
      <VehicleSearch
        vehicles={vehicles.filter(
          (v) =>
            db.branches.some(
              (b) => b.name === v.branch && b.status === 'Active',
            ) &&
            (!trip.pickup ||
              !trip.returnDate ||
              !vehicleIssue(
                v,
                trip.pickup + 'T' + (trip.pickupTime || '09:00'),
                trip.returnDate + 'T' + (trip.returnTime || '09:00'),
                db.reservations,
                serviceRecords,
              )),
        )}
        trip={trip}
        onNavigate={navigatePublic}
      />
    );
  }

  function setVehicles(update, records = serviceRecords) {
    save(
      { vehicles: update(vehicles), serviceRecords: records },
      'Fleet',
      'Fleet updated',
      page.type,
    );
  }

  const openVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setPage({ type: 'details', vehicle });
  };

  const saveVehicle = (vehicle) => {
    if (
      vehicles.some(
        (v) =>
          v.id !== vehicle.id &&
          v.plate.trim().toUpperCase() === vehicle.plate.trim().toUpperCase(),
      )
    )
      return notify('This registration plate is already in use.');
    if (vehicle.id) {
      setVehicles((current) =>
        current.map((item) => (item.id === vehicle.id ? vehicle : item)),
      );
      setSelectedVehicle(vehicle);
      setPage({ type: 'details', vehicle });
    } else {
      const nextNumber = 1001 + vehicles.length;
      const saved = {
        ...vehicle,
        id: `V-${nextNumber}`,
        transmission:
          vehicle.fullTransmission === 'Automatic' ? 'Auto' : 'Manual',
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
      current.map((vehicle) =>
        vehicle.id === updatedVehicle.id ? updatedVehicle : vehicle,
      ),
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
          : vehicle,
      ),
    );
  };

  const scheduleMaintenance = (details) => {
    if (
      details.startDate < today() ||
      details.expectedReturn < details.startDate
    )
      return notify('Check maintenance dates.');
    if (
      db.reservations.some(
        (r) =>
          (r.vehicleId === details.vehicle.id ||
            r.plate === details.vehicle.plate) &&
          !['Cancelled', 'Completed', 'Rejected', 'Expired'].includes(
            r.status,
          ) &&
          overlaps(
            r.pickupDate,
            r.returnDate,
            details.startDate,
            details.expectedReturn + 'T23:59:59',
          ),
      )
    ) {
      return notify('Maintenance conflicts with a booking.');
    }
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

    setVehicles(
      (current) =>
        current.map((vehicle) =>
          vehicle.id === details.vehicle.id && details.startDate <= today()
            ? { ...vehicle, status: 'In maintenance' }
            : vehicle,
        ),
      [record, ...serviceRecords],
    );
    setSelectedServiceRecord(record);
    setPage({ type: 'maintenance' });
  };

  const saveServiceRecord = (record) => {
    const records = serviceRecords.some((entry) => entry.id === record.id)
      ? serviceRecords.map((entry) => (entry.id === record.id ? record : entry))
      : [record, ...serviceRecords];
    setVehicles(
      (current) =>
        current.map((vehicle) =>
          vehicle.plate === record.plate
            ? {
                ...vehicle,
                status:
                  record.status === 'Completed'
                    ? record.vehicleStatus
                    : 'In maintenance',
                nextService: record.nextService,
              }
            : vehicle,
        ),
      records,
    );
    setSelectedServiceRecord(record);
    setPage({ type: 'maintenance' });
  };

  const saveInspection = (vehicle) => {
    setVehicles((current) =>
      current.map((entry) => (entry.id === vehicle.id ? vehicle : entry)),
    );
    setSelectedVehicle(vehicle);
    setPage({ type: 'details', vehicle });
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
                          : selectedVehicle
                            ? 'Vehicle Details'
                            : 'Vehicle List';

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar
        user={user}
        logout={logout}
        settings={can('System settings')}
        activeMenu={activeMenu}
        bookings={can('Bookings')}
        finance={can('Finance')}
        onSelectMenu={(menu) => {
          if (menu === 'Deposits & Invoices') return navigate('/deposits');
          if (menu === 'Reservations') return navigate('/bookings');
          if (menu === 'Overview') return navigate('/dashboard');
          if (menu === 'Settings') return navigate('/settings');
          setActiveMenu(menu);
          setSelectedVehicle(null);
          if (menu === 'Categories') setPage({ type: 'categories' });
          else if (menu === 'Availability') setPage({ type: 'availability' });
          else if (menu === 'Pricing & rates') setPage({ type: 'pricing' });
          else if (menu === 'Add-ons') setPage({ type: 'addOns' });
          else if (menu === 'Maintenance') setPage({ type: 'maintenance' });
          else setPage({ type: 'list' });
        }}
      />

      <div className="flex-1 flex flex-col">
        <Navbar title={pageTitle} />

        <main className="flex-1">
          {page.type === 'form' ? (
            <VehicleForm
              vehicle={page.vehicle}
              onCancel={() =>
                setPage(
                  selectedVehicle
                    ? { type: 'details', vehicle: selectedVehicle }
                    : { type: 'list' },
                )
              }
              onSave={saveVehicle}
            />
          ) : page.type === 'photos' ? (
            <VehiclePhotos
              vehicle={page.vehicle}
              onSave={updated => {
                const current = vehicles.find(v => v.id === updated.id);
                if (!current || JSON.stringify(current.photos) !== JSON.stringify(page.vehicle.photos)) {
                  notify('Vehicle photos changed. Reopen this vehicle to refresh.');
                  return false;
                }
                const next = { ...current, photos: updated.photos };
                if (!save({ vehicles: vehicles.map(v => v.id === next.id ? next : v) },
                  'Fleet', 'Vehicle photos updated', next.id)) return false;
                openVehicle(next);
                notify('Vehicle photos saved.');
                return true;
              }}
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
              onCancel={() =>
                setPage({ type: 'details', vehicle: selectedVehicle })
              }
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
              onManagePhotos={() =>
                setPage({ type: 'photos', vehicle: selectedVehicle })
              }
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
