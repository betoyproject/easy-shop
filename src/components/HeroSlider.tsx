import { ArrowRight, Sparkles, Star } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Autoplay, EffectFade, Keyboard, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';

const slides = [
    {
        category: 'All',
        eyebrow: 'The new everyday collection',
        title: 'Wear what',
        accent: 'feels like you.',
        text: 'Thoughtfully made clothes for real life. Comfortable, versatile and easy to love.',
        cta: 'Shop new arrivals',
        image: "https://i.pinimg.com/736x/5a/a3/ab/5aa3abc1622099aebc0e96c2e01fe64e.jpg",
        alt: 'Woman wearing a relaxed neutral outfit',
    },
    {
        category: 'Men',
        eyebrow: 'Modern essentials',
        title: 'Sharp, without',
        accent: 'trying hard.',
        text: 'Jackets, shirts and polos that work from Monday to the weekend.',
        cta: 'Shop men',
        image: "https://i.pinimg.com/736x/bc/ba/ed/bcbaed4956eebec4d2ea92e93e4ba6dd.jpg",
        alt: 'Man in a modern outfit',
    },
    {
        category: 'Kids',
        eyebrow: 'Playful and soft',
        title: 'Made for',
        accent: 'little adventures.',
        text: 'Comfy pieces that keep up with running, climbing and everything in between.',
        cta: 'Shop kids',
        image: "https://i.pinimg.com/1200x/96/bb/21/96bb21a6146a83b572e867b424a43e10.jpg",
        alt: 'Child wearing casual clothes',
    },
];

type HeroSliderProps = {
    onShop: (category: string) => void;
    onExplore: () => void;
};

export default function HeroSlider({ onShop, onExplore }: HeroSliderProps) {
    const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
    ).matches;

    return (
        <section className="scroll-mt-20 bg-stone-100" id="home">
            <Swiper
                modules={[A11y, Autoplay, EffectFade, Keyboard, Pagination]}
                effect="fade"
                fadeEffect={{ crossFade: true }}
                speed={reduceMotion ? 0 : 700}
                rewind
                keyboard={{ enabled: true, onlyInViewport: true }}
                pagination={{ clickable: true }}
                autoplay={
                    reduceMotion
                        ? false
                        : {
                              delay: 5000,
                              disableOnInteraction: false,
                              pauseOnMouseEnter: true,
                          }
                }
                className="[--swiper-pagination-color:#2563eb]"
            >
                {slides.map((slide, index) => {
                    const Heading = index === 0 ? 'h1' : 'h2';

                    return (
                        <SwiperSlide
                            key={slide.category}
                            className="h-auto! bg-stone-100"
                        >
                            {({ isActive }) => (
                                <div className="grid h-full lg:grid-cols-2">
                                    <div className="order-2 flex flex-col justify-center px-6 pt-10 pb-16 md:px-16 lg:order-1 lg:py-16">
                                        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-400">
                                            <Sparkles size={16} />{' '}
                                            {slide.eyebrow}
                                        </p>
                                        <Heading className="font-serif text-5xl leading-[1.05] md:text-7xl">
                                            {slide.title}
                                            <br />
                                            <em className="text-blue-700">
                                                {slide.accent}
                                            </em>
                                        </Heading>
                                        <p className="mt-5 max-w-md text-lg text-stone-600">
                                            {slide.text}
                                        </p>
                                        <div className="mt-8 flex flex-wrap items-center gap-6">
                                            <button
                                                className="inline-flex items-center justify-center gap-2 rounded-none bg-stone-900 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-700"
                                                tabIndex={isActive ? 0 : -1}
                                                onClick={() =>
                                                    onShop(slide.category)
                                                }
                                            >
                                                {slide.cta}{' '}
                                                <ArrowRight size={19} />
                                            </button>
                                            <button
                                                className="font-semibold underline underline-offset-4 hover:text-blue-700"
                                                tabIndex={isActive ? 0 : -1}
                                                onClick={onExplore}
                                            >
                                                Explore collections
                                            </button>
                                        </div>
                                        <p className="mt-10 flex items-center gap-2 text-sm text-stone-500">
                                            <b className="flex items-center gap-1 text-stone-900">
                                                4.9{' '}
                                                <Star
                                                    size={14}
                                                    fill="currentColor"
                                                />
                                            </b>
                                            Loved by 12,000+ customers
                                        </p>
                                    </div>
                                    <div className="relative order-1 h-80 lg:order-2 lg:h-auto lg:min-h-160">
                                        <img
                                            className="absolute inset-0 size-full object-cover"
                                            src={slide.image}
                                            alt={slide.alt}
                                        />
                                    </div>
                                </div>
                            )}
                        </SwiperSlide>
                    );
                })}
            </Swiper>
        </section>
    );
}