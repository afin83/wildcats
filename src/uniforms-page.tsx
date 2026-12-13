import { useState } from 'react'
import { Modal } from '../packages/design-system/modal'
import arrow from './assets/uniform-arrow.svg'
import back from './assets/uniform-back.png'
import front from './assets/uniform-front.png'
import one from './assets/uniform-one.svg'
import recycle from './assets/uniform-recycle.svg'
import shorts from './assets/uniform-shorts.png'
import homeScreen from './assets/uniform-step-1.png'
import moreScreen from './assets/uniform-step-2.png'
import shopScreen from './assets/uniform-step-3.png'
import clubSearchScreen from './assets/uniform-step-4.png'
import wildcatsShopScreen from './assets/uniform-step-5.png'
import trainingBack from './assets/uniform-training-back.png'
import trainingFront from './assets/uniform-training-front.png'
import two from './assets/uniform-two.svg'
import { ClubInfoIntro } from './club-info-intro'
import { newPlayerPages, sitePages } from './site-pages'
import { WildcatsBanner } from './teams-landing-page'
import './uniforms-page.css'

const products = [
  { name: 'Wildcats playing singlet', required: true, price: '$50.00', type: 'singlet', front, back },
  { name: 'Wildcats playing shorts', required: true, price: '$40.00', type: 'shorts' },
  { name: 'Wildcats training singlet', required: false, price: '$40.00', type: 'singlet', front: trainingFront, back: trainingBack },
  { name: 'Second hand', price: 'From $25.00', type: 'second-hand' },
] as const

const steps = [
  { screen: homeScreen, instruction: 'Tap More in the bottom right corner.' },
  { screen: moreScreen, instruction: 'Tap Shop.' },
  { screen: shopScreen, instruction: 'Tap the second dropdown box' },
  { screen: clubSearchScreen, instruction: 'Search Capalaba Wildcats and select the club' },
  { screen: wildcatsShopScreen, instruction: 'Choose your uniform items and add them to your cart.' },
]

function UniformProduct({ product }: { product: typeof products[number] }) {
  const [open, setOpen] = useState(false)
  const { name, price, type } = product
  const isShorts = type === 'shorts'
  const secondHand = type === 'second-hand'

  return (
    <article className="flex flex-col gap-3 sm:gap-6">
      <div className="uniform-product-image relative aspect-485/461 bg-surface-raised">
        {secondHand ? (
          <>
            <img src={shorts} alt="" className="absolute top-[41%] left-[39.8%] w-[52.58%]" />
            <img src={front} alt="Playing singlet and shorts" className="absolute top-[9.5%] left-[7.42%] w-[64.71%]" />
            <h3 className="absolute w-full border-t-2 border-ink text-right">
              <span className="inline-block bg-ink px-2 py-1 text-ds-caption font-bold text-white sm:px-4 sm:py-2 sm:text-ds-body">{name}</span>
            </h3>
          </>
        ) : isShorts ? (
          <img src={shorts} alt="" className="absolute inset-0 m-auto w-[64.54%]" />
        ) : (
          <>
            <img src={product.back} alt="" className="absolute top-[10.4%] left-[9.9%] w-[46.67%]" />
            <img src={product.front} alt="" className="absolute top-[18.6%] left-[57.75%] h-[72%] w-auto -translate-x-1/2" />
          </>
        )}
      </div>
      <div className="flex grow flex-col text-small">
        {secondHand ? (
          <p>Second hand uniforms available (Limited sizes and stock available).</p>
        ) : (
          <>
            <h3>{name} ({product.required ? 'required' : 'optional'})</h3>
            <p>
              <button type="button" className="inline-text-link cursor-pointer" aria-label={`View size guide for ${name}`} aria-haspopup="dialog" onClick={() => setOpen(true)}>View size guide</button>
            </p>
            <Modal open={open} onClose={() => setOpen(false)} title={`${name} size guide`}>
              <div className="grid gap-4 text-body">
                <p>{isShorts
                  ? 'Lay a comfortable pair of sports shorts flat. Measure across the unstretched waistband and down the outside seam from the waist to the hem.'
                  : 'Lay a well-fitting singlet flat. Measure across the chest just below the armholes and from the top of the shoulder to the hem.'}</p>
                <p><a href={sitePages.contact.path}>Send us your measurements</a> for help choosing a size. You can try on your uniform and swap sizes at pickup.</p>
              </div>
            </Modal>
          </>
        )}
        <p className="mt-auto pt-2 text-ds-body font-bold sm:text-ds-lead">{price}</p>
      </div>
    </article>
  )
}

function OrderGuide() {
  return (
    <section className="mt-16 grid grid-cols-1 gap-8 lg:mt-26 lg:gap-12" aria-labelledby="how-to-order">
      <div className="grid gap-4">
        <h2 id="how-to-order" className="font-club-display text-ds-club-section font-bold uppercase min-[68rem]:text-ds-club-section-wide">How to order</h2>
        <p className="text-body sm:text-lead">We manage all our uniform orders through the Basketball Connect app. If you’re new to the app, <a href={newPlayerPages.basketballConnect.path}>find out more here</a>. The process is easy.</p>
      </div>
      <ol className="grid gap-8 text-body sm:pl-8">
        <li className="flex items-start gap-4">
          <img src={one} alt="" />
          <div>
            <h3 className="font-bold">Select and pay for the uniforms you need.</h3>
            <p>Use the size guides above to choose your sizes. If you get a size wrong, you can try on your uniform and swap it when you pick up your order.</p>
          </div>
        </li>
        <li className="flex items-start gap-4">
          <img src={two} alt="" />
          <div>
            <h3 className="font-bold">Pick up your order</h3>
            <p>Once we receive your order, we’ll contact you to organise a time to pick it up.</p>
          </div>
        </li>
      </ol>
      <h3 id="app-steps" className="border-b border-border-subtle pb-4 text-ds-lead font-bold">How to order through the Basketball Connect app</h3>
      <ol className="uniforms-steps text-small" tabIndex={0} aria-labelledby="app-steps">
        {steps.map(({ screen, instruction }, index) => (
          <li key={screen} className="grid min-w-0 grid-rows-[1fr_auto] gap-4">
            <p className="flex min-h-12 gap-2"><span aria-hidden="true">{index + 1}.</span>{instruction}</p>
            <img src={screen} alt="" width="590" height="1278" className="h-auto w-full" loading="lazy" draggable={false} />
          </li>
        ))}
      </ol>
    </section>
  )
}

export function UniformsPage() {
  return (
    <div className="@container">
      <WildcatsBanner title={sitePages.uniforms.label} className="club-info-banner" />
      <div className="club-info-content uniforms-page">
        <ClubInfoIntro title="What you’ll need" description={sitePages.uniforms.intro} />
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-10 sm:gap-y-12 lg:gap-y-16">
          {products.map(product => <UniformProduct key={product.name} product={product} />)}
        </div>
        <section className="mt-12 flex flex-col items-start gap-6 bg-interaction-primary/10 p-6 sm:flex-row lg:mt-16 lg:p-10">
          <div className="shrink-0 rounded-2xl bg-interaction-primary p-3"><img src={recycle} alt="" /></div>
          <div>
            <h2 className="text-ds-lead font-bold">Uniform swap and buybacks</h2>
            <p className="mt-1 text-body">We offer free uniform swaps and a buyback program for uniforms that are in good condition and can be worn again.</p>
            <a className="mt-4 inline-flex items-center gap-2 text-ds-body font-bold text-interaction-primary hover:underline" href={sitePages.contact.path}>
              Contact us for more info <img src={arrow} alt="" />
            </a>
          </div>
        </section>
        <OrderGuide />
      </div>
    </div>
  )
}
