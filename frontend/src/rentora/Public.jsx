import {
  ArrowRight,
  MapPin,
  CalendarDays,
  Clock3,
  BadgeCheck,
  Headphones,
  Car,
  CarFront,
  Van,
  Search as SearchIcon,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useRental } from './context';
import { Field, Form, Button, Modal } from './UI';
import { stamp, today, followingDay } from './model';
import PublicHeader from '../components/PublicHeader';
import PublicFooter from '../components/PublicFooter';

const benefits = [
  ['Easy booking', 'Compare daily rates in one place', Clock3],
  ['Flexible pickup', 'Choose a branch that suits you', BadgeCheck],
  ['Local support', 'Talk to our rental team', Headphones],
];
const categories = [
  [
    'Economy cars',
    'Compact, efficient and easy to drive.',
    'Best for city trips',
    'Car',
  ],
  [
    'SUVs & Crossovers',
    'More space and comfort for longer trips.',
    'Best for family outings',
    'SUV',
  ],
  [
    'Vans & MPVs',
    'Travel together with extra seats and room.',
    'Best for groups',
    'Van',
  ],
];
const steps = [
  ['Choose a vehicle', 'Select your pickup branch and rental dates.'],
  ['Confirm your booking', 'Sign in and provide the required details.'],
  [
    'Pick up and drive',
    'Bring your verified documents and collect the vehicle.',
  ],
];
const reasons = [
  [
    'Transparent pricing',
    'See rental rates and charges clearly before booking.',
  ],
  [
    'Document review',
    'Track your driving license verification in your profile.',
  ],
  ['Flexible pickup', 'Choose a branch and rental period that suit you.'],
  ['Helpful support', 'Reach out to our team whenever you need assistance.'],
];
const questions = [
  [
    'What documents do I need?',
    'A valid driving licence and any other documents required during verification.',
  ],
  [
    'How can I book a vehicle?',
    'Choose your location and dates, select a vehicle and complete your booking.',
  ],
  [
    'Can I change or cancel my booking?',
    'Changes and cancellations are subject to the rental policy. Contact us for help.',
  ],
  [
    'Where can I collect my vehicle?',
    'Choose an available pickup branch during the booking process.',
  ],
];
function Heading({ tag, title, children }) {
  return (
    <div className="r-section-title">
      <small>{tag}</small>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
function Points({ items, numbers }) {
  return items.map(([title, copy], i) => (
    <article key={title}>
      <b>{numbers ? i + 1 : '✓'}</b>
      <div>
        <h3>{title}</h3>
        <p>{copy}</p>
      </div>
    </article>
  ));
}
function Search() {
  const [open, setOpen] = useState(false),
    [dates, setDates] = useState({});
  const [start, setStart] = useState(today);
  const { db } = useRental();
  const navigate = useNavigate();
  return (
    <>
      <Form
        className="r-card r-find"
        submit={
          <>
            <SearchIcon size={19} />
            Search vehicles
          </>
        }
        onSave={({ branch }) => {
          if (!dates.pickup) {
            setStart(dates.pickup || followingDay(today()));
            setOpen(true);
            return;
          }
          navigate('/search?' + new URLSearchParams({ branch, ...dates }));
        }}
      >
        <h2 className="sr-only">Find your next rental</h2>
        <Field
          name="branch"
          label={
            <>
              <MapPin size={17} />
              Pickup location
            </>
          }
          options={[
            { label: 'Select branch', value: '' },
            ...db.branches
              .filter((b) => b.status === 'Active')
              .map((b) => b.name),
          ]}
        />
        <label className="r-field">
          <span>
            <CalendarDays size={17} />
            Pickup and return dates
          </span>
          <button
            type="button"
            className="r-date"
            onClick={() => {
              setStart(dates.pickup || followingDay(today()));
              setOpen(true);
            }}
          >
            {dates.pickup
              ? [dates.pickup, dates.returnDate]
                  .map((d) =>
                    new Date(d + 'T12:00:00').toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    }),
                  )
                  .join('  →  ')
              : 'Choose dates'}
            <ChevronDown size={16} />
          </button>
        </label>
      </Form>
      {open && (
        <Modal title="Pickup and return dates" close={() => setOpen(false)}>
          <Form
            submit="Apply dates"
            onSave={(values) => {
              if (values.returnDate <= values.pickup)
                return 'Return must be after pickup.';
              setDates(values);
              setOpen(false);
            }}
          >
            <Field
              label="Pickup date"
              type="date"
              name="pickup"
              defaultValue={dates.pickup || followingDay(today())}
              min={today()}
              onChange={(e) => {
                const v = e.target.value;
                setStart(v);
                const end = e.target.form.elements.returnDate;
                if (v && end.value <= v) end.value = followingDay(v);
              }}
            />
            <Field
              label="Return date"
              type="date"
              name="returnDate"
              defaultValue={dates.returnDate || followingDay(start)}
              min={followingDay(start)}
            />
          </Form>
        </Modal>
      )}
    </>
  );
}
function Home() {
  return (
    <main className="r-home">
      <section className="r-hero">
        <div>
          <span className="rt-eyebrow">Vehicle rental in Sri Lanka</span>
          <h1>
            Your journey,
            <br />
            your way.
          </h1>
          <p>
            From city streets to the south coast, find a vehicle that fits your
            trip.
          </p>
          <Button to="/search">
            Browse vehicles <ArrowRight size={18} />
          </Button>
        </div>
      </section>
      <Search />
      <section className="r-three r-benefits">
        {benefits.map(([title, copy, Icon]) => (
          <article className="r-card" key={title}>
            <Icon size={24} />
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          </article>
        ))}
      </section>
      <section className="r-categories">
        <Heading tag="FIND YOUR RIDE" title="A vehicle for every journey">
          Choose the type of vehicle that suits your plans, budget and travel
          needs.
        </Heading>
        <div className="r-three">
          {categories.map(([title, copy, tip, type], i) => (
            <article className="r-card" key={title}>
              <b>
                {
                  [
                    <Car key="car" />,
                    <CarFront key="suv" />,
                    <Van key="van" />,
                  ][i]
                }
              </b>
              <h3>{title}</h3>
              <p>{copy}</p>
              <small>{tip}</small>
              <Link
                to={'/search?category=' + type}
                aria-label={'Browse ' + title}
              >
                Explore options →
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section className="r-card r-steps">
        <Heading tag="HOW IT WORKS" title="Rent a vehicle in three easy steps">
          A simple process from finding your vehicle to getting on the road.
        </Heading>
        <div className="r-three">
          <Points items={steps} numbers />
        </div>
      </section>
      <section className="r-reasons">
        <Heading tag="WHY RENTORA" title="Rent with confidence">
          Everything you need for a smooth and stress-free journey.
        </Heading>
        <div>
          <Points items={reasons} />
        </div>
      </section>
      <section className="r-card r-faq">
        <Heading tag="NEED TO KNOW" title="Frequently asked questions" />
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <ChevronDown size={18} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <section className="r-row r-cta">
        <div>
          <h2>Ready for your next journey?</h2>
          <p>Find the right rental vehicle and make every trip easier.</p>
        </div>
        <Button to="/search">
          Browse vehicles <ArrowRight size={18} />
        </Button>
      </section>
    </main>
  );
}
function About() {
  return (
    <main className="r-info">
      <h1>About Rentora</h1>
      <p>Making vehicle rental simple, accessible and reliable.</p>
      <div>
        <article className="r-card">
          <h2>Our story</h2>
          <p>
            We help people find the right vehicle for everyday trips, weekend
            adventures and business travel.
          </p>
          <h2>Our promise</h2>
          <p>Transparent pricing. Easy booking. Friendly service.</p>
        </article>
        <article>
          <h2>What matters to us</h2>
          <p>Safety and reliability</p>
          <p>Clear, honest pricing</p>
          <p>Respect for every customer</p>
        </article>
      </div>
    </main>
  );
}
function Contact() {
  const { db, save, notify } = useRental(),
    { email, phone, address } = db.business;
  const [revision, setRevision] = useState(0);
  function send(data) {
    const message = {
      id: crypto.randomUUID(),
      title: data.subject,
      message: data.name + ' (' + data.email + ') — ' + data.message,
      recipient: 'Admin',
      channel: 'In-app',
      time: stamp(),
      status: 'Received',
      targets: db.users.filter((u) => u.role === 'Admin').map((u) => u.id),
    };
    if (
      save(
        { messages: [message, ...db.messages] },
        'Contact',
        'Enquiry received',
        message.id,
        data.name,
      )
    ) {
      setRevision(revision + 1);
      notify('Message saved to the local admin inbox.');
    }
  }
  return (
    <main className="r-info r-contact">
      <h1>Contact us</h1>
      <p>Have a question? We are happy to help.</p>
      <div>
        <article className="r-card">
          <h2>Get in touch</h2>Email
          <p>
            <a href={'mailto:' + email}>{email}</a>
          </p>
          Phone
          <p>
            <a href={'tel:' + phone.replaceAll(' ', '')}>{phone}</a>
          </p>
          Branch hours
          {db.branches
            .filter((b) => b.status === 'Active')
            .map((b) => (
              <p key={b.id}>
                {b.name} · {b.hours}
              </p>
            ))}
          <p>{address}</p>
        </article>
        <Form
          key={revision}
          onSave={send}
          submit="Send message"
          className="r-card"
        >
          <div className="r-grid">
            <Field name="name" label="Full name" placeholder="Enter name" />
            <Field
              name="email"
              type="email"
              label="Email address"
              placeholder="Enter email"
            />
            <Field
              name="subject"
              label="Subject"
              wide
              placeholder="What can we help with?"
            />
            <Field
              name="message"
              label="Message"
              type="textarea"
              wide
              placeholder="Write your message"
            />
          </div>
        </Form>
      </div>
    </main>
  );
}
export default function Website({ page }) {
  return (
    <div className="r-website">
      <PublicHeader />
      {page === 'about' ? (
        <About />
      ) : page === 'contact' ? (
        <Contact />
      ) : (
        <Home />
      )}
      <PublicFooter />
    </div>
  );
}
