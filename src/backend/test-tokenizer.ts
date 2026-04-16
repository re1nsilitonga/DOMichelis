import { tokenize, Token } from "./Tokenizer";

const rawHtml = `
<html>

<head>
<meta http-equiv="Content-Type" content="text/html; charset=windows-1252">
<meta http-equiv="Content-Language" content="en-us">
<meta name="GENERATOR" content="Microsoft FrontPage 4.0">
<meta name="ProgId" content="FrontPage.Editor.Document">
<title>Homepage Rinaldi Munir</title>
<meta name="Microsoft Theme" content="blends 011">
</head>

<body background="blegtext.gif" bgcolor="#CCCCCC" text="#000000" link="#993300" vlink="#0000FF" alink="#FF9900">

<!--mstheme--><font face="Trebuchet MS, Arial, Helvetica">

<div align="center">
<!--mstheme--></font>
  <table border="0" cellpadding="0" cellspacing="0" width="90%">
    <tr>
      <td align="center" valign="top" colspan="5" width="100%"><!--mstheme--><font face="Trebuchet MS, Arial, Helvetica"><p align="center"><font size="7"><i>Homepage </i>Rinaldi Munir</font></p>
        <p align="center"><font size="5">Sekolah Teknik Elektro dan Informatika (STEI)
      ITB</font></p>
        <center>
      <p align="center" style="border-bottom-style: solid; border-bottom-color: #FF0000">&nbsp;</p>
        </center>
        <!--mstheme--></font>
        </td>
      </tr>
      <tr>
        <td width="19%"><!--mstheme--><font face="Trebuchet MS, Arial, Helvetica"><img border="0" src="FracFern02.jpg" width="146" height="183"><!--mstheme--></font></td>
        <td width="61%" colspan="3"><!--mstheme--><font face="Trebuchet MS, Arial, Helvetica">
          <p style="margin-left: 6; margin-right: 6" align="center"><font face="Courier New" size="2"><i>Hidup
          lebih dari harus sekedar tetap hidup. Masalahnya, bagaimana membuat
          hidup itu bermakna, memancarkan cahaya gemilang ke masa depan, </i></font><font face="Courier New" size="2"><i>
          sekalipun harus mengorbankan hidup itu sendiri. Bila ini sudah
          tercapai, maka tidak ada bedanya dengan berapa lama hidup itu. </i>(Mushashi)</font><!--mstheme--></font></td>
        <td width="20%"><!--mstheme--><font face="Trebuchet MS, Arial, Helvetica"><img border="0" src="Sierpinski.png" width="161" height="179"><!--mstheme--></font></td>
      </tr>
      <tr>
        <td valign="top" width="19%"><!--mstheme--><font face="Trebuchet MS, Arial, Helvetica"><p style="line-height: 100%; margin-top: 12"><font size="3"><b>Personal</b></font><font size="4"><br>
        </font><a href="perihal.htm"><font size="2" color="#FF0000">Perihal
          Saya</font></a><font size="2"><br>
          <a href="http://rinaldimunir.wordpress.com/"><font color="#FF0000">Catatanku
          di Blog</font></a></font>
        <p><font size="2">E-mail:</font><font size="1">
        </font>
 <a href="mailto:rinaldi@informatika.org"><font size="2">rinaldi@informatika.org</font></a>
          </p>
          <p><strong><i><a href="link.htm"><font color="#FF0000" size="3">Tautan</font></a></i></strong>
          </p>

<a href="http://s06.flagcounter.com/more/xUN"><img src="https://s06.flagcounter.com/count/xUN/bg=FFFFFF/txt=000000/border=CCCCCC/columns=2/maxflags=12/viewers=0/labels=0/" alt="free counters" border="0"></a>
          <p>&nbsp;<!--mstheme--></font></td>
        <td width="3%"><!--mstheme--><font face="Trebuchet MS, Arial, Helvetica"><!--mstheme--></font></td>
        <td valign="top" width="55%">
        <!--mstheme--><font face="Trebuchet MS, Arial, Helvetica"><p align="center">~~~~~~~
        </p>
        <p align="center"><font size="3"><b>Pengantar</b></font>
        </p>
        <p><font size="3">Selamat datang. Anda memasuki situs web personal saya,
        Rinaldi Munir, seorang dosen biasa di ITB. Situs ini berisi data dan informasi
        yang anda butuhkan untuk perkuliahan, khususnya kuliah yang saya berikan di Program
        Studi Teknik Informatika ITB.&nbsp;</font>
        </p>
        <p><font size="3">Supaya tidak 'berat', saya juga menyediakan Informasi ringan seperti foto,
        gambar, kartun, video, dan beberapa berkas musik MP3. Jangan lewatkan
        rubrik resonansi yang menghadirkan banyak tulisan yang mengandung hikmah
        kehidupan. Tidak lupa sejumlah artikel yang bisa dijadikan renungan.&nbsp;</font>
        </p>
        <p><font size="3">Selamat menikmati.</font>
        </p>
        <p>&nbsp; 
        </p>
          <p align="center" style="border-top-style: solid; border-top-color: #FF0000">&nbsp;
        </p>
        <p align="left">&nbsp;
          <p align="center">&nbsp;
          <p><font size="3">&nbsp;</font><!--mstheme--></font></td>
        <td width="3%"><!--mstheme--><font face="Trebuchet MS, Arial, Helvetica"><!--mstheme--></font></td>
        <td valign="top" width="20%">
        <!--mstheme--><font face="Trebuchet MS, Arial, Helvetica"><p style="margin-top: 12"><font size="3"><b>Mata Kuliah</b></font><font size="4"><br>
        </font>
        <a href="PTI/pti.htm"><font size="2" color="#FF0000">1. Pengenalan Teknologi Informasi - B </font></a>
        <font size="2"><br><a href="Matdis/matdis.htm"><font size="2" color="#FF0000">2. Matematika
        Diskrit</font></a><font size="2"><br>
        <a href="AljabarGeometri/algeo.htm"><font size="2" color="#FF0000">3. Aljabar Linier dan Geometri</font></a><font size="2"><br>
        <a href="Stmik/stmik.htm"><font color="#FF0000">4. Strategi Algoritma</font></a><font color="#3366FF"><br>
        </font>
        <a href="Sosif/sosif.htm"><font color="#FF0000">5. Socio-informatika dan Profesionalisme</font></a><font color="#3366FF"><br>
        </font>
        <a href="Kriptografi/kriptografi.htm"><font color="#FF0000">6. Kriptografi (S1-IF)</font></a><font color="#3366FF"><br>
        <a href="KriptografiS2-EL/kriptografiS2-EL.htm"><font color="#FF0000">7. Kriptografi dan Aplikasinya (S2)</font></a><font color="#3366FF"><br>  
        <a href="Kriptografi-dan-Koding/kriptografi-sti.htm"><font color="#FF0000">8. Kriptografi (S1-STI)</font></a><font color="#3366FF"><br>
        </font><a href="MetNum/metnum.htm"><font color="#FF0000">9. Topik Khusus Informatika (Metode Numerik & Logika Fuzzy)<br>
        </font><a href="Probstat/probstat.htm"><font color="#FF0000">10. Probabilitas dan Statistik<br>
        </font></a><a href="Citra/citra.htm"><font color="#FF0000">11. Pemrosesan Citra Digital</font></a></font> <br>
        <a href="TeoriKomputasi/teorikomputasi.htm"><font color="#FF0000">12. Teori Komputasi (S2)</font></a>
        <br><a href="MetNumLan/metnumlan.htm"><font color="#FF0000">13. Metode Numerik Lanjut (S2)</font></a>
        <font color="#3366FF">
        <br><a href="Unhan/kriptounhan.htm"><font color="#FF0000">14. Teknologi Kriptografi Militer (S2 Unhan)</font></a>
        <font color="#3366FF">
        <font color="#3366FF">
        <br><a href="Studi-Mandiri/StudiMandiri.htm"><font color="#FF0000">15. Studi Mandiri (S2)</font></a>
        <font color="#3366FF">
        <br><a href="Tambahan/tambahan.htm"><font color="#FF0000">16. Kriptografi dan Keamanan Informasi</font></a>
        <font color="#3366FF">

        <a href="ta.htm"><font color="#FF0000" size="2"><br><br>
        Tugas Akhir, Tesis, dan Disertasi</font></a>
        <p style="margin-top: 12">&nbsp;
        <p style="margin-top: 12"><strong><font size="3">Galeri Koleksi</font></strong><font size="3"><br>
        </font><font size="2"><a href="Koleksi/Citra%20Uji/CitraUji.htm"><font color="#FF0000">Citra Uji</font></a><br>
        <a href="Koleksi/Foto/foto.htm"><font color="#FF0000">
        Foto</font></a><br>
        <a href="Koleksi/musik.htm"><font color="#FF0000">Musik</font></a><br>
        <a href="Koleksi/artikel.htm"><font color="#FF0000">Artikel</font></a><br>
        <a href="Koleksi/resonansi.htm"><font color="#FF0000">Resonansi</font></a><br>
        <a href="Koleksi/slide%20ppt%20dan%20pps.htm"><font color="#FF0000"><i>Slide
        </i>(<i>ppt</i> dan <i>pps</i>) </font></a></font><br>
        <a href="Koleksi/video.htm"><font color="#FF0000" size="2">Video</font></a><font size="2"><br>
       
        <p><strong><font size="3">Karya</font></strong><font size="3"><br>
        </font><a href="penelitian.htm"><font color="#FF0000">Daftar publikasi</font></a><br>
        <a href="diktat.htm"><font color="#FF0000">Diktat</font></a><br>
        <a href="Buku/buku.htm"><font color="#FF0000">Buku</font></a><br>
        </font>
       
        <p><strong><font size="2"><br>
        </font></strong>
        <font size="2">
        <p>&nbsp;
        <p></font>
          <p>&nbsp;<!--mstheme--></font></td>
      </tr>
    </table>
<!--mstheme--><font face="Trebuchet MS, Arial, Helvetica">
</div>

<!--mstheme--></font>


</body>

</html>
`;

function logToken(token: Token, index: number): void {
  if (token.type === "Text") {
    const preview = (token.content ?? "").replace(/\s+/g, " ").trim();
    console.log(
      `${index}. [Text] ${preview.length > 60 ? preview.slice(0, 60) + "..." : preview}`,
    );
    return;
  }

  const attrs = token.attributes ? JSON.stringify(token.attributes) : "{}";
  console.log(`${index}. [${token.type}] <${token.tagName}> attrs=${attrs}`);
}

function findFirstTokenByTag(
  tokens: Token[],
  tagName: string,
  type?: Token["type"],
): Token | undefined {
  return tokens.find(
    (token) => token.tagName === tagName && (type ? token.type === type : true),
  );
}

const tokens = tokenize(rawHtml);

console.log("=== Ringkasan Tokenizer ===");
console.log(`Total token: ${tokens.length}`);

const counts = tokens.reduce(
  (acc, token) => {
    acc[token.type] += 1;
    return acc;
  },
  {
    StartTag: 0,
    EndTag: 0,
    SelfClosingTag: 0,
    Text: 0,
  } as Record<Token["type"], number>,
);

console.log("Jumlah tiap tipe:", counts);
console.log("\n=== 40 token pertama ===");
tokens.slice(0, 40).forEach(logToken);

// Validasi aturan 1: text harus ditangkap.
const hasHomepageText = tokens.some(
  (token) =>
    token.type === "Text" && (token.content ?? "").includes("Homepage"),
);
console.log("\n[CHECK] Text token berisi kata 'Homepage':", hasHomepageText);

// Validasi aturan 2: semua atribut ditangkap.
const bodyToken = findFirstTokenByTag(tokens, "body", "StartTag");
console.log("[CHECK] Atribut body terambil:", bodyToken?.attributes);

// Validasi aturan 3: komentar dihapus.
const hasCommentResidue = tokens.some(
  (token) =>
    (token.content ?? "").includes("mstheme") ||
    token.tagName === "!--mstheme--",
);
console.log("[CHECK] Tidak ada komentar mstheme tersisa:", !hasCommentResidue);

// Validasi aturan 4: tag aneh tidak di-skip (contoh: head, meta).
const headToken = findFirstTokenByTag(tokens, "head", "StartTag");
const metaToken = findFirstTokenByTag(tokens, "meta", "SelfClosingTag");
console.log(
  "[CHECK] Tag <head> terdeteksi sebagai StartTag:",
  Boolean(headToken),
);
console.log("[CHECK] Tag <meta> terdeteksi:", Boolean(metaToken));

// Validasi aturan 5: void element dianggap SelfClosingTag meskipun tanpa '/>'.
const imgToken = findFirstTokenByTag(tokens, "img", "SelfClosingTag");
const brToken = findFirstTokenByTag(tokens, "br", "SelfClosingTag");
console.log("[CHECK] Tag <img> sebagai SelfClosingTag:", Boolean(imgToken));
console.log("[CHECK] Tag <br> sebagai SelfClosingTag:", Boolean(brToken));

// Validasi tambahan: boolean attribute harus bernilai "true".
const booleanAttributeTokens = tokenize(
  "<input required disabled><option selected>Opt</option>",
);
const inputToken = findFirstTokenByTag(
  booleanAttributeTokens,
  "input",
  "SelfClosingTag",
);
const optionToken = findFirstTokenByTag(
  booleanAttributeTokens,
  "option",
  "StartTag",
);
const booleanAttributesAreTrue =
  inputToken?.attributes?.required === "true" &&
  inputToken?.attributes?.disabled === "true" &&
  optionToken?.attributes?.selected === "true";
console.log(
  '[CHECK] Boolean attribute menjadi "true":',
  Boolean(booleanAttributesAreTrue),
);

console.log("\n=== Contoh token penting ===");
if (bodyToken) {
  logToken(bodyToken, -1);
}
if (metaToken) {
  logToken(metaToken, -1);
}
if (imgToken) {
  logToken(imgToken, -1);
}
