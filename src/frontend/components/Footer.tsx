import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="py-8 md:py-12 px-4 md:px-8 bg-[#98c6ea]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-[#011939] text-sm md:text-base font-normal leading-relaxed max-w-lg text-center md:text-left">
          Tugas Besar 2 Mata Kuliah IF2211 Strategi Algoritma 2025/2026 <br />
          Teknik Informatika 2024 Institut Teknologi Bandung.
        </p>

        <Image
          src="/Logo_Domichelis.svg"
          alt="DOMichelis Logo"
          width={102}
          height={102}
          className="w-16 h-16 md:w-24 md:h-24"
        />
      </div>
    </footer>
  );
}
