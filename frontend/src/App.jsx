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

// New Binodya module screens
import BookingSummaryCart from './pages/BookingSummaryCart';
import CustomerBookingDetails from './pages/CustomerBookingDetails';
import BookingApproval from './pages/BookingApproval';
import BookingStatusHistory from './pages/BookingStatusHistory';
import AgreementSignDownload from './pages/AgreementSignDownload';
import ReturnInspection from './pages/ReturnInspection';
import ConditionChecklistUpload from './pages/ConditionChecklistUpload';
import MileageFuelCharges from './pages/MileageFuelCharges';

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

const MENU_TO_PAGE = {
  Vehicles: 'list',
  'Fleet & Rates': 'list',
  Categories: 'categories',
  Availability: 'availability',
  'Pricing & rates': 'pricing',
  'Add-ons': 'addOns',
  Maintenance: 'maintenance',
  Reservations: 'reservationsList',
  'Rental Agreements': 'agreements',
  'Pickup & Return': 'pickupReturn',
  'ID & License Check': 'licenseCheck',
  'Customer Reviews': 'customerReviews',
  'Deposits & Invoices': 'mileageFuel',
};

const PAGE_TO_MENU = {
  list: 'Vehicles',
  details: 'Vehicles',
  form: 'Vehicles',
  photos: 'Vehicles',
  vehicleCondition: 'Vehicles',
  categories: 'Categories',
  availability: 'Availability',
  pricing: 'Pricing & rates',
  'Add-ons': 'Add-ons',
  addOns: 'Add-ons',
  maintenance: 'Maintenance',
  scheduleMaintenance: 'Maintenance',
  serviceRecord: 'Maintenance',
  maintenanceHistory: 'Maintenance',
  reservationRequest: 'Reservations',
  reservationsList: 'Reservations',
  bookingCart: 'Reservations',
  customerBookingDetails: 'Reservations',
  bookingApproval: 'Reservations',
  bookingStatusHistory: 'Reservations',
  agreements: 'Rental Agreements',
  agreementSign: 'Rental Agreements',
  licenseCheck: 'ID & License Check',
  pickupReturn: 'Pickup & Return',
  returnInspection: 'Pickup & Return',
  conditionChecklist: 'Pickup & Return',
  mileageFuel: 'Deposits & Invoices',
  customerReviews: 'Customer Reviews',
};

const PAGE_TITLES = {
  form: 'Edit Vehicle',
  photos: 'Vehicle Photo Upload',
  categories: 'Vehicle Categories',
  availability: 'Availability & Status',
  pricing: 'Rental Rates & Pricing',
  addOns: 'Add-On Management',
  maintenance: 'Maintenance Dashboard',
  scheduleMaintenance: 'Schedule Maintenance',
  serviceRecord: 'Service Record',
  maintenanceHistory: 'Maintenance History',
  vehicleCondition: 'Vehicle Condition',
  reservationRequest: 'Reservation Request & Add-On Summary',
  reservationsList: 'Reservation & Booking Management',
  bookingCart: 'Selected Vehicle & Add-On Booking Cart',
  customerBookingDetails: 'Customer Booking Details & Rental Period',
  bookingApproval: 'Booking Approval & Rejection',
  bookingStatusHistory: 'Booking Status, History & Change Requests',
  agreements: 'Rental Agreements',
  agreementSign: 'Agreement Signing & Download',
  licenseCheck: 'Customer Identity & Driving License Verification',
  pickupReturn: 'Vehicle Pickup Inspection',
  returnInspection: 'Vehicle Return Inspection & Charges',
  conditionChecklist: 'Vehicle Condition Checklist & Photo Upload',
  mileageFuel: 'Mileage, Fuel & Additional Charges',
  customerReviews: 'Customer Feedback, Ratings & Reviews',
};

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
  const [draftBooking, setDraftBooking] = useState({
    bookingCode: 'RES-0845',
    driverName: 'Kasun Perera',
    vehicle: 'Toyota RAV4 Hybrid (2025)',
    cartTotal: 448,
    settlement: null,
  });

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

  const navigateToPage = (type, extra = {}) => {
    if (type !== 'details' && type !== 'form' && type !== 'photos' && type !== 'vehicleCondition') {
      setSelectedVehicle(null);
    }
    setPage({ type, ...extra });
    setActiveMenu(PAGE_TO_MENU[type] || 'Vehicles');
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
    setActiveMenu('Vehicles');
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
    navigateToPage('maintenance');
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
    navigateToPage('maintenance');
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
      : PAGE_TITLES[page.type] || (selectedVehicle ? 'Vehicle Details' : 'Vehicle List');

  const moduleTabs = [
    { id: 'reservationRequest', label: 'New Reservation' },
    { id: 'reservationsList', label: `Bookings (${reservations.length})` },
    { id: 'bookingCart', label: 'Booking Cart' },
    { id: 'customerBookingDetails', label: 'Customer Details' },
    { id: 'bookingApproval', label: 'Approval' },
    { id: 'bookingStatusHistory', label: 'Status & History' },
    { id: 'agreements', label: 'Agreements' },
    { id: 'agreementSign', label: 'Sign & PDF' },
    { id: 'licenseCheck', label: 'ID & License Check' },
    { id: 'pickupReturn', label: 'Pickup Inspection' },
    { id: 'returnInspection', label: 'Return Inspection' },
    { id: 'conditionChecklist', label: 'Condition Checklist' },
    { id: 'mileageFuel', label: 'Mileage & Fuel' },
    { id: 'customerReviews', label: 'Reviews' },
  ];

  const activeReservation =
    reservations.find((r) => r.id === selectedReservationId) || reservations[0];

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar
        activeMenu={activeMenu}
        activePageType={page.type}
        settings={true}
        onSelectMenu={(menu) => {
          const nextType = MENU_TO_PAGE[menu] || 'list';
          navigateToPage(nextType);
          setActiveMenu(menu);
        }}
        onSelectPage={(pageType) => {
          navigateToPage(pageType);
        }}
        logout={() => {
          navigateToPage('list');
        }}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={pageTitle} />

        <div className="bg-white border-b border-[#E2E8F0] px-6 py-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigateToPage('list')}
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
                onClick={() => navigateToPage(tab.id)}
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
              onGoToList={() => navigateToPage('reservationsList')}
            />
          ) : page.type === 'reservationsList' ? (
            <ReservationsListPage
              reservations={reservations}
              onUpdateStatus={updateReservationStatus}
              onOpenRequest={() => navigateToPage('reservationRequest')}
              onSelectForAgreement={(id) => {
                setSelectedReservationId(id);
                navigateToPage('agreements');
              }}
            />
          ) : page.type === 'bookingCart' ? (
            <BookingSummaryCart
              onContinue={(payload) => {
                setDraftBooking((prev) => ({
                  ...prev,
                  vehicle: payload?.vehicle?.name || prev.vehicle,
                  cartTotal: payload?.cartTotal ?? prev.cartTotal,
                }));
                navigateToPage('customerBookingDetails');
              }}
            />
          ) : page.type === 'customerBookingDetails' ? (
            <CustomerBookingDetails
              onBackToCart={() => navigateToPage('bookingCart')}
              onSaveDetails={(details) => {
                setDraftBooking((prev) => ({
                  ...prev,
                  bookingCode: details.bookingCode || prev.bookingCode,
                  driverName: details.driverName || prev.driverName,
                }));
                navigateToPage('bookingApproval');
              }}
            />
          ) : page.type === 'bookingApproval' ? (
            <BookingApproval
              onDecision={(decisionPayload) => {
                if (activeReservation?.id) {
                  updateReservationStatus(
                    activeReservation.id,
                    decisionPayload.decision === 'approved' ? 'Approved' : 'Cancelled'
                  );
                }
                if (decisionPayload.decision === 'approved') {
                  navigateToPage('agreementSign');
                }
              }}
            />
          ) : page.type === 'bookingStatusHistory' ? (
            <BookingStatusHistory
              onApplyChange={() => navigateToPage('bookingApproval')}
              onCancelBooking={(payload) => {
                if (payload?.refId) updateReservationStatus(payload.refId, 'Cancelled');
                navigateToPage('reservationsList');
              }}
            />
          ) : page.type === 'agreements' ? (
            <AgreementVerificationPage
              reservations={reservations}
              selectedReservationId={selectedReservationId}
              onToggleLicense={toggleLicenseCheck}
              onSignAgreement={signAgreement}
            />
          ) : page.type === 'agreementSign' ? (
            <AgreementSignDownload
              onDownload={() => {
                if (activeReservation?.id) {
                  signAgreement(activeReservation.id, activeReservation.customer?.fullName);
                }
              }}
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
          ) : page.type === 'returnInspection' ? (
            <ReturnInspection
              onCompleteReturn={(summary) => {
                setDraftBooking((prev) => ({ ...prev, settlement: summary }));
                if (activeReservation?.id) {
                  handleSaveInspection(activeReservation.id, 'return', summary);
                }
                navigateToPage('mileageFuel');
              }}
            />
          ) : page.type === 'conditionChecklist' ? (
            <ConditionChecklistUpload
              onSaveReport={() => navigateToPage('returnInspection')}
            />
          ) : page.type === 'mileageFuel' ? (
            <MileageFuelCharges
              settlement={draftBooking.settlement || undefined}
              onPostInvoice={() => navigateToPage('customerReviews')}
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
                setPage(
                  selectedVehicle
                    ? { type: 'details', vehicle: selectedVehicle }
                    : { type: 'list' }
                )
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
              onSchedule={() => navigateToPage('scheduleMaintenance')}
              onHistory={() => navigateToPage('maintenanceHistory')}
              onServiceRecord={(record) => {
                setSelectedServiceRecord(record || serviceRecords[0]);
                navigateToPage('serviceRecord');
              }}
            />
          ) : page.type === 'maintenanceHistory' ? (
            <MaintenanceHistory
              vehicles={vehicles}
              onBack={() => navigateToPage('maintenance')}
              onViewRecord={(record) => {
                setSelectedServiceRecord(record);
                navigateToPage('serviceRecord');
              }}
            />
          ) : page.type === 'scheduleMaintenance' ? (
            <ScheduleMaintenance
              vehicles={vehicles}
              onCancel={() => navigateToPage('maintenance')}
              onSave={scheduleMaintenance}
            />
          ) : page.type === 'serviceRecord' ? (
            <ServiceRecord
              record={selectedServiceRecord}
              onCancel={() => navigateToPage('maintenance')}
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
                navigateToPage('list');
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