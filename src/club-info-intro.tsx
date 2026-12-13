import './club-info-intro.css'

export function ClubInfoIntro({ title, description }: { title: string; description?: string }) {
  return (
    <div className="club-info-intro grid gap-4">
      <h2 className="font-club-display text-ds-club-section font-bold uppercase min-[68rem]:text-ds-club-section-wide">{title}</h2>
      {description && <p className="text-body sm:text-lead">{description}</p>}
    </div>
  )
}
