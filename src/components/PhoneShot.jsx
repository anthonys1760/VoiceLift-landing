import { PHONE_H, PHONE_W } from '../data/appScreens'

export default function PhoneShot({
  src,
  alt,
  screen,
  className = '',
  loading = 'lazy',
  frameless = false,
}) {
  const img = (
    <img
      data-screen={screen}
      src={src}
      width={PHONE_W}
      height={PHONE_H}
      alt={alt}
      loading={loading}
      decoding="async"
    />
  )

  if (frameless) {
    const cls = className ? `shot ${className}` : 'shot'
    return <div className={cls}>{img}</div>
  }

  const cls = className ? `iphone ${className}` : 'iphone'
  return (
    <div className={cls}>
      <div className="iphone-fit">
        <span className="iphone-action" aria-hidden="true" />
        <span className="iphone-vol iphone-vol-up" aria-hidden="true" />
        <span className="iphone-vol iphone-vol-down" aria-hidden="true" />
        <span className="iphone-power" aria-hidden="true" />
        <div className="iphone-case">
          <div className="iphone-bezel" aria-hidden="true" />
          <div className="iphone-screen">{img}</div>
        </div>
      </div>
    </div>
  )
}
