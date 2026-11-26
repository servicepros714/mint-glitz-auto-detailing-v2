const STEPS = [
  { title: 'Pick your service', text: 'Basic Detail or Premium Detail, with the Exterior Wash added if you want the outside done.' },
  { title: 'Choose a day and time', text: 'Open start times show live on the calendar, seven days a week.' },
  { title: 'Tell us where to come', text: 'Add your vehicle and the address where it will be parked.' },
  { title: 'We show up and get to work', text: 'We bring our own water and power. Pay online with code PREPAY for $15 off, or pay later.' },
]

export default function Process() {
  return (
    <section id="process" className="proc">
      <div className="container">
        <h2 className="h2 proc-title">Four short steps to a booked detail</h2>
        <ol className="proc-steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="proc-step">
              <span className="proc-n" aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
