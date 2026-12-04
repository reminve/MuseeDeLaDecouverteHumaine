type AccessoryItem = {
  name: string
  reason: string
}

export default function AccessoriesList({ items }: { items: AccessoryItem[] }) {
  return (
    <section className="smart__block decathlon__advice" aria-label="Accessoires conseillés">
      <p className="smart__title">À associer, d’après vos choix</p>
      <ul>
        {items.map((item) => (
          <li key={item.name}>
            <strong>{item.name}</strong> · {item.reason}
          </li>
        ))}
      </ul>
    </section>
  )
}
