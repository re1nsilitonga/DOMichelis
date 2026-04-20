'use client';

import Image from 'next/image';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '@/components/Footer';

export default function LandingPage() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState('HOME');
  const [carouselTranslate, setCarouselTranslate] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const heroRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const workflowRef = useRef<HTMLDivElement>(null);
  const teamRef = useRef<HTMLDivElement>(null);
  const carouselContainerRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { id: 'HOME', label: 'HOME', ref: heroRef },
    { id: 'ABOUT', label: 'ABOUT', ref: aboutRef },
    { id: 'HOW', label: 'HOW', ref: workflowRef },
    { id: 'TEAM', label: 'TEAM', ref: teamRef },
  ];
  // disini aja karena hard coded jg

  const teamMembers = [
    {
      name: 'Reinsen Silitonga',
      id: '13524093',
      role: 'HTML Parser, Dom Builder, Docker Implementer',
      image: '/Foto_Reinsen.jpg',
      bgColor: 'border-b-8 border-[#001838]',
    },
    {
      name: 'Nashiruddin Akram',
      id: '13524090',
      role: 'CSS Selector, Selector Matching, LCA & Multithread',
      image: '/Foto_Akram.jpg',
      bgColor: 'border-b-8 border-[#98c6ea]',
    },
    {
      name: 'Arghawisesa D. Arham',
      id: '13524100',
      role: 'BFS/DFS CSS-Aware, frontend + UI/UX, Deploy',
      image: '/Foto_Argha.jpg',
      bgColor: 'border-b-8 border-[#e6ff00]',
    },
  ];

  const steps = [
    {
      number: '01',
      title: 'URL / HTML',
      description: 'INPUT TAUTAN WEBSITE ATAU UNGGAH FILE HTML MENTAH ANDA.',
      dotColor: 'bg-[#001838]',
    },
    {
      number: '02',
      title: 'CSS SELECTOR',
      description: 'TENTUKAN TARGET ELEMEN MENGGUNAKAN ID, CLASS, ATAU TAG.',
      dotColor: 'bg-[#98c6ea]',
    },
    {
      number: '03',
      title: 'BFS / DFS',
      description: 'PILIH MESIN PENCARI: PENELUSURAN MELEBAR ATAU MENDALAM.',
      dotColor: 'bg-[#e6ff00]',
    },
    {
      number: '04',
      title: 'RESULTS',
      description: 'DAPATKAN JALUR VISUAL DAN DATA STATISTIK PENCARIAN.',
      dotColor: 'bg-[#001838]',
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      // update active state navbar
      const sections = [
        { ref: heroRef, id: 'HOME' },
        { ref: aboutRef, id: 'ABOUT' },
        { ref: workflowRef, id: 'HOW' },
        { ref: teamRef, id: 'TEAM' },
      ];

      let currentSection = 'HOME';
      for (const section of sections) {
        if (section.ref.current) {
          const rect = section.ref.current.getBoundingClientRect();
          if (rect.top < window.innerHeight / 2) {
            currentSection = section.id;
          }
        }
      }
      setActiveNav(currentSection);

      // logic stepsnya (scroll event)
      if (workflowRef.current && carouselContainerRef.current) {
        const rect = workflowRef.current.getBoundingClientRect();
        const sectionTop = rect.top;
        const sectionHeight = rect.height;
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;

        const containerRect = carouselContainerRef.current.getBoundingClientRect();
        const containerLeft = containerRect.left;

        const stepWidth = viewportWidth < 768 ? 280 : 410;
        const stepGap = viewportWidth < 768 ? 24 : 48;
        const stepTotal = stepWidth + stepGap;
        const viewportCenter = viewportWidth / 2;
        const cardCenter = stepWidth / 2;
        const centerOffset = viewportCenter - containerLeft - cardCenter;

        const startPos = centerOffset;
        const endPos = centerOffset - (3 * stepTotal);
        const scrollableDistance = sectionHeight - viewportHeight;

        const delayStart = 0.17;
        const delayEnd = 0.17;
        const activeZone = 1 - delayStart - delayEnd;

        if (sectionTop <= 0 && scrollableDistance > 0) {
          const scrolled = Math.abs(sectionTop);
          const rawProgress = Math.max(0, Math.min(1, scrolled / scrollableDistance));

          let carouselProgress: number;
          if (rawProgress <= delayStart) {
            carouselProgress = 0;
          } else if (rawProgress >= 1 - delayEnd) {
            carouselProgress = 1;
          } else {
            carouselProgress = (rawProgress - delayStart) / activeZone;
          }
          const translate = startPos + carouselProgress * (endPos - startPos);
          setCarouselTranslate(translate);
        } else if (sectionTop > 0) {
          setCarouselTranslate(startPos);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleScroll);
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <div className="w-full bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 h-16 md:h-20 bg-[#98c6ea] backdrop-blur-lg flex items-center justify-between px-4 md:px-8 z-50">
        <div className="flex items-center gap-4">
          <Image
            src="/Logo_Domichelis.svg"
            alt="DOMichelis Logo"
            width={67}
            height={67}
            className="w-12 h-12 md:w-16 md:h-16"
          />
        </div>

        <button
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <span className={`block w-6 h-0.5 bg-[#001838] transition-transform ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-6 h-0.5 bg-[#001838] transition-opacity ${mobileMenuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-6 h-0.5 bg-[#001838] transition-transform ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>

        <div className="hidden md:flex gap-8 items-center">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                item.ref?.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`font-bold text-base tracking-tight uppercase transition-all ${
                activeNav === item.id
                  ? 'text-[#001838] border-b-4 border-[#001838] pb-2'
                  : 'text-[rgba(0,24,56,0.6)] pb-2 hover:text-[#001838] hover:border-b-4 hover:border-[#001838]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => router.push('/main')}
          className="hidden md:block bg-[#001838] text-white px-6 py-2 font-bold text-base rounded-none hover:opacity-90 transition-opacity"
        >
          MULAI
        </button>
      </nav>

      {mobileMenuOpen && (
        <div className="fixed top-16 left-0 right-0 bg-[#98c6ea] z-40 flex flex-col items-center gap-4 py-6 md:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                item.ref?.current?.scrollIntoView({ behavior: 'smooth' });
                setMobileMenuOpen(false);
              }}
              className={`font-bold text-base tracking-tight uppercase transition-all ${
                activeNav === item.id
                  ? 'text-[#001838] border-b-4 border-[#001838] pb-1'
                  : 'text-[rgba(0,24,56,0.6)] pb-1 hover:text-[#001838] hover:border-b-4 hover:border-[#001838]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => router.push('/main')}
            className="bg-[#001838] text-white px-6 py-2 font-bold text-base rounded-none mt-2 hover:opacity-90 transition-opacity"
          >
            MULAI →
          </button>
        </div>
      )}

      {/* Home */}
      <section ref={heroRef} className="pt-16 md:pt-20 bg-gradient-to-b md:bg-gradient-to-r from-[#01183b] to-[#f8f8f8] relative">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0 min-h-[500px] md:min-h-[700px]">
          <div className="bg-[#01183b] flex flex-col gap-4 md:gap-6 px-6 md:px-12 py-12 md:py-20 justify-center">
            <div className="bg-[#98c6ea] text-[#001838] px-3 md:px-4 py-1.5 md:py-2 font-bold text-xs md:text-sm tracking-wide w-fit">
              TUGAS BESAR 2 · IF2211 STRATEGI ALGORITMA
            </div>

            <h1 className="font-bold text-[40px] sm:text-[56px] lg:text-[84px] leading-[48px] sm:leading-[64px] lg:leading-[96px] text-white">
              <span className="underline decoration-[#98c6ea] decoration-2 md:decoration-4 underline-offset-4 md:underline-offset-8">TELUSURI</span> <br />
              DOM. <br />
              <span className="underline decoration-[#98c6ea] decoration-2 md:decoration-4 underline-offset-4 md:underline-offset-8">TEMUKAN</span> <br />
              <span className="text-[#e6ff00]">ELEMENNYA.</span>
            </h1>

            <p className="text-sm md:text-lg text-[rgba(255,255,255,0.7)] max-w-lg">
              Pemanfaatan BFS dan DFS dalam Mekanisme Penelusuran CSS pada pohon Document Object Model
            </p>

            <button
              onClick={() => router.push('/main')}
              className="bg-[#e6ff00] text-[#001838] px-6 md:px-10 py-3 md:py-4 font-bold text-sm md:text-lg w-fit hover:opacity-90 transition-opacity"
            >
              MULAI EKSPLORASI
            </button>
          </div>

          <div className="bg-[#f8f8f8] flex items-center justify-center min-h-[300px] md:min-h-0 p-6 md:p-10">
            <Image
              src="/HeroImage.png"
              alt="DOM Tree Visualization"
              width={600}
              height={500}
              className="w-full h-full object-contain max-h-[280px] md:max-h-[580px]"
              priority
            />
          </div>
        </div>
      </section>

      {/* About */}
      <section ref={aboutRef} className="py-12 md:py-20 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-8 md:mb-12">
            <div className="bg-[#98c6ea] text-[#001838] px-4 md:px-6 py-2 md:py-3 font-bold text-lg md:text-2xl">TENTANG</div>
            <div className="flex-1 h-0.5 bg-[rgba(0,24,56,0.1)]"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">
            <div>
              <h2 className="font-bold text-[36px] sm:text-[48px] lg:text-[72px] text-[#001838] leading-tight mb-4 md:mb-8">
                APA ITU <br />
                DOMICHELIS?
              </h2>
              <p className="text-sm md:text-base text-[#595f67] max-w-lg leading-relaxed">
                DOMichelis adalah aplikasi traversal pohon HTML (DOM Tree) yang menggunakan algoritma Breadth First Search (BFS) dan Depth First Search (DFS) untuk melakukan pencarian elemen berdasarkan CSS selector pada struktur DOM.
              </p>
            </div>

            <div className="flex justify-center">
              <Image
                src="/Logo_Domichelis.svg"
                alt="DOMichelis Logo"
                width={255}
                height={255}
                className="w-40 h-40 md:w-64 md:h-64"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Alur Kerja */}
      <section ref={workflowRef} className="min-h-[300vh] bg-[#f5f5f5] relative">
        <div className="sticky top-0 h-screen flex flex-col justify-center items-center px-4 md:px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <h2 className="font-bold text-[28px] sm:text-[36px] lg:text-[51px] text-[#001838] text-center mb-16 md:mb-32 tracking-wide">
              ALUR KERJA SISTEM
            </h2>

            <div ref={carouselContainerRef} className="relative h-72 md:h-96 overflow-hidden">
              <div className="absolute top-16 md:top-20 left-0 right-0 h-1 bg-[rgba(0,24,56,0.1)] z-0"></div>

              <div
                className="flex gap-6 md:gap-12 transition-transform duration-100 ease-out"
                style={{
                  transform: `translateX(${carouselTranslate}px)`,
                }}
              >
                {steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex-none w-[280px] md:w-[410px] flex flex-col items-center gap-3 md:gap-4 pt-4 md:pt-8"
                  >
                    <div className="opacity-20 font-bold text-[56px] md:text-[96px] leading-none text-[#001838] tracking-tighter">
                      {step.number}
                    </div>

                    <div className="flex items-center gap-2 md:gap-3">
                      <div className={`w-4 h-4 md:w-6 md:h-6 ${step.dotColor}`}></div>
                      <h3 className="font-bold text-[18px] md:text-[28px] text-[#1a1c1c] uppercase leading-tight">
                        {step.title}
                      </h3>
                    </div>

                    <p className="text-xs md:text-sm text-[#41474d] font-regular leading-relaxed text-center px-2">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section ref={teamRef} className="py-12 md:py-20 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-bold text-[28px] sm:text-[36px] lg:text-[48px] text-[#001838] mb-8 md:mb-16 tracking-tight">MEET THE TEAM!</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-12">
            {teamMembers.map((member, idx) => {
              const roleBgColor =
                member.name === 'Reinsen Silitonga'
                  ? 'bg-[#98c6ea] text-[#001838]'
                  : member.name === 'Nashiruddin Akram'
                    ? 'bg-[#001838] text-white'
                    : 'bg-[#e2e2e2] text-[#001838]';

              return (
                <div
                  key={idx}
                  className={`bg-white ${member.bgColor} p-6 md:p-10 flex flex-col gap-6 md:gap-8`}
                >
                  <Image
                    src={member.image}
                    alt={member.name}
                    width={150}
                    height={150}
                    className="w-28 h-28 md:w-40 md:h-40 object-cover"
                  />

                  <div>
                    <h3 className="font-bold text-lg md:text-2xl text-[#1a1c1c] uppercase mb-2 md:mb-3">
                      {member.name}
                    </h3>
                    <p className="text-xs md:text-sm text-[#41474d] mb-4 md:mb-6">{member.id}</p>
                    <div className={`${roleBgColor} text-xs md:text-sm font-normal px-3 md:px-4 py-2 md:py-3 leading-relaxed`}>
                      {member.role}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
