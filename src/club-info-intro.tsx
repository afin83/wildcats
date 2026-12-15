import './club-info-intro.css'

export function ClubInfoIntro({ title, description }: { title: string; description?: string }) {
  return (
    <div className="club-info-intro grid gap-4">
      <h2 className="text-section min-[68rem]:text-ds-section-wide">{title}</h2>
      {description && <p className="text-body sm:text-lead">{description}</p>}
    </div>
  )
}
