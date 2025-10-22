import React, { useEffect, useState, useRef } from 'react';

export default function Home() {

// 1. Definisikan State dan Ref di Awal Fungsi
const [isLoading, setIsLoading] = useState(true);
const preloaderRef = useRef(null);

// 2. Fungsi Pemuatan Gambar (Tidak perlu diubah, sudah benar)
const loadAllDeferredImages = () => {
    const lazyImages = document.querySelectorAll('img.lazy-load-deferred[data-src]');
    const lazyBackgrounds = document.querySelectorAll('.lazy-load-deferred[data-background-image]');
    
    // Perbaikan: Pastikan console.log berada di luar blok if(lazyImages.length === 0)
    // agar console.warn tetap muncul jika tidak ada gambar.
    if (lazyImages.length === 0) {
        console.warn("❌ Peringatan: Tidak ada gambar dengan kelas 'lazy-load-deferred' dan atribut 'data-src' yang ditemukan.");

    }

    if (lazyBackgrounds.length === 0) {
        console.warn("❌ Peringatan: Tidak ada latar belakang lazy yang ditemukan.");
    }

    lazyBackgrounds.forEach(el => {
        const imageUrl = el.getAttribute('data-background-image');
        
        if (imageUrl) {
            // Ini akan menambahkan style inline: style="background-image: url(...)"
            el.style.backgroundImage = `url(${imageUrl})`;
            el.removeAttribute('data-background-image');
        }
    });

    lazyImages.forEach(img => {
        const srcValue = img.getAttribute('data-src');
        if (srcValue) {
            img.setAttribute('src', srcValue);
            img.removeAttribute('data-src');
        } else {
            console.error(`⚠️ Error: data-src hilang pada elemen gambar: ${img.alt}`);
        }
    });
    
    const totalLazyImages = lazyImages.length + lazyBackgrounds.length;

    console.log(`✅ ${totalLazyImages} gambar lazy berhasil dipicu pemuatannya.`);
};

// 3. Logic Side Effect (useEffect) - BAGIAN INI YANG DIPERBAIKI
useEffect(() => {
    let windowLoadHandled = false; // Flag untuk memastikan window.load hanya ditangani sekali

    const handleAnimationEnd = (event) => {
        // Hanya memproses event dari elemen preloader (jika perlu)
        if (event.target !== preloaderRef.current) return;
        
        // Hapus listeners dari preloader setelah selesai
        const preloaderElement = preloaderRef.current;
        if (preloaderElement) {
            preloaderElement.removeEventListener('animationend', handleAnimationEnd);
            preloaderElement.removeEventListener('transitionend', handleAnimationEnd);
        }

        // Jalankan logika utama
        if (!windowLoadHandled) { // Pastikan hanya dijalankan setelah window.load
            setIsLoading(false);
            loadAllDeferredImages();
            
            windowLoadHandled = true; // Set flag
        }
    };

    const handleWindowLoad = () => {
        if (windowLoadHandled) return; // Lindungi dari pemanggilan ganda
        
        const preloaderElement = preloaderRef.current;
        
        if (preloaderElement) {
            // 1. Tambahkan listener pada preloader
            preloaderElement.addEventListener('animationend', handleAnimationEnd);
            preloaderElement.addEventListener('transitionend', handleAnimationEnd); 
            
            // 2. **FALLBACK TIMER**: Tambahkan timeout jika event CSS gagal terpicu.
            // (e.g., animasi terlalu singkat, atau browser tidak men-trigger event)
            setTimeout(() => {
                if (!windowLoadHandled) {
                    // Jalankan fallback jika event CSS belum memicu logic
                    setIsLoading(false);
                    loadAllDeferredImages();
                    windowLoadHandled = true; 
                }
            }, 1000); // 1 detik, cukup lama untuk menutupi durasi animasi fade-out
            
        } else {
            // Fallback: Jika preloaderRef.current hilang/null, langsung sembunyikan setelah jeda
            setTimeout(() => {
                if (!windowLoadHandled) {
                    setIsLoading(false);
                    loadAllDeferredImages();
                    windowLoadHandled = true;
                }
            }, 500);
        }
    };

    // Panggil logika: Jika sudah selesai muat, atau tambahkan listener
    if (document.readyState === 'complete') {
        handleWindowLoad();
    } else {
        window.addEventListener('load', handleWindowLoad);
    }

    // Cleanup: Menghapus listener window.load (Ini yang penting)
    return () => {
        window.removeEventListener('load', handleWindowLoad);
        
        // Hapus juga listener dari preloader jika komponen di-unmount sebelum selesai
        const preloaderElement = preloaderRef.current;
        if (preloaderElement) {
             preloaderElement.removeEventListener('animationend', handleAnimationEnd);
             preloaderElement.removeEventListener('transitionend', handleAnimationEnd);
        }
    };
}, []);


  const [activeItem, setActiveItem] = useState('1');

    const handleItemClick = (id) => {
      setActiveItem(id);
    };

    // Definisikan data menu Anda
    const menuItems = [
      { id: '1', href: '#1', icon: 'fa fa-home', text: 'Home' },
      { id: '2', href: '#2', icon: 'fa fa-user', text: 'About' },
      { id: '3', href: '#3', icon: 'fa fa-pencil', text: 'All Project' },
      { id: '4', href: '#4', icon: 'fa fa-image', text: 'Thesis' },
      { id: '5', href: '#5', icon: 'fa fa-envelope', text: 'Contact' },
    ];




  // 1. Definisikan State untuk setiap input
    const [formData, setFormData] = useState({
        name: '',
        subject: '',
        message: '',
    });

    const phoneNumber = "6282371720972"; 
    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [id]: value, 
        }));
    };

    // 3. Handler untuk mengirim formulir
    const handleSubmit = (e) => {
        e.preventDefault(); // Mencegah refresh halaman default
        const { name, subject, message } = formData;
        
        // Validasi form
        if (!name.trim() || !subject.trim() || !message.trim()) {
            alert('Harap isi semua field yang diperlukan.');
            return;
        }
        
        // Format pesan WhatsApp
        const formattedMessage = 
            `Halo, saya ${name.trim()}.\n\nSaya ingin membahas: ${subject.trim()}.\n\nPesan saya:\n${message.trim()}`;
        
        const encodedMessage = encodeURIComponent(formattedMessage);
        
        window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
        
        setFormData({
            name: '',
            subject: '',
            message: '',
        });
    };
  return (
    <div>
        <div className="sequence">
        {isLoading && (
          <div ref={preloaderRef} className="seq-preloader">
            <svg width="39" height="16" viewBox="0 0 39 16" xmlns="http://www.w3.org/2000/svg" className="seq-preload-indicator"><g fill="#F96D38">
              <path className="seq-preload-circle seq-preload-circle-1" d="M3.999 12.012c2.209 0 3.999-1.791 3.999-3.999s-1.79-3.999-3.999-3.999-3.999 1.791-3.999 3.999 1.79 3.999 3.999 3.999z"/>
              <path className="seq-preload-circle seq-preload-circle-2" d="M15.996 13.468c3.018 0 5.465-2.447 5.465-5.466 0-3.018-2.447-5.465-5.465-5.465-3.019 0-5.466 2.447-5.466 5.465 0 3.019 2.447 5.466 5.466 5.466z"/>
              <path className="seq-preload-circle seq-preload-circle-3" d="M31.322 15.334c4.049 0 7.332-3.282 7.332-7.332 0-4.049-3.282-7.332-7.332-7.332s-7.332 3.283-7.332 7.332c0 4.05 3.283 7.332 7.332 7.332z"/></g></svg>
          </div>
        )}  
        </div>

          
        <nav>
          <div className="logo">
              <img src="assets/img/logo.png" alt="Kodeku.Site"/>
          </div>
          <div className="mini-logo">
              <img src="assets/img/mini_logo.png" alt="mini logo"/>
          </div>
          <ul>
            {menuItems.map((item) => (
              <li key={item.id}>
                <a href={item.href} onClick={() => handleItemClick(item.id)}              
                  className={activeItem === item.id ? 'active' : ''}
                >
                  <i className={item.icon}></i> 
                  <em>{item.text}</em>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="slides">
          <div className="slide" id={1}>
            <div className="content first-content">
              <div className="container-fluid">
                <div className="col-md-3">
                  <div className="author-image">
                    <img src="assets/img/author_image.png" alt="" />
                  </div>
                </div>
                <div className="col-md-9">
                  <h2>Muhammad Fahru Rozi</h2>
                  <p>
                    IT Graduate • Backend Specialist | Fullstack Enthusiast • DevOps
                    Engineer • Data Analyst • UI/UX Designer — Menciptakan teknologi
                    yang terintegrasi, efisien, dan berdampak.
                  </p>
                  <div className="main-btn">
                    <a href="#2">Read More</a>
                  </div>
                  <div className="fb-btn">
                    <a
                      href="assets/docs/Resume_M Fahru Rozi.pdf"
                      download="Resume-M Fahru Rozi.pdf"
                    >
                      📄 MY Resume
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="slide lazy-load-deferred" id={2} data-background-image="assets/img/second_bg.jpg">
            <div className="content second-content">
              <div className="container-fluid">
                <div className="col-md-6">
                  <div className="left-content">
                    <h2>About Me</h2>
                    <p style={{ textAlign: "justify" }}>
                      Hai, saya Rozi, seorang lulusan
                      <strong> Teknologi Informasi Universitas Sumatera Utara </strong>
                      yang gemar bereksperimen dengan teknologi.
                    </p>
                    <p style={{ textAlign: "justify" }}>
                      Fokus utama saya ada di <strong>Web Development</strong> dan
                      <strong> DevOps</strong>, dengan keahlian dalam menggunakan
                      <strong> Laravel(PHP) dan NextJS(React), Docker, GitHub, CI/CD, serta ekosistem hosting
                      </strong>
                      . Selain itu, saya juga senang mengembangkan diri di bidang
                      <strong> Mobile Development(Flutter), Data Analysis, UI/UX Design, hingga
                        desain kreatif.
                      </strong>
                    </p>
                    <p style={{ textAlign: "justify" }}>
                      Saya sudah mengerjakan berbagai proyek, mulai dari
                      <strong> sistem inventory &amp; POS, CRM, custom web apps, hingga landing
                        page untuk company dan UMKM. </strong>
                      Bagi saya, setiap proyek adalah tantangan untuk memecahkan masalah
                      nyata sekaligus kesempatan untuk belajar hal baru.
                    </p>
                    <p style={{ textAlign: "justify" }}>
                      Saya percaya bahwa teknologi bukan sekadar kode, melainkan
                      <strong> solusi nyata untuk kehidupan sehari-hari.</strong> Karena
                      itu, saya selalu terbuka untuk belajar, berkolaborasi, dan
                      menciptakan inovasi — entah itu lewat
                      <strong> coding, desain, bahkan ide bisnis baru.</strong>
                    </p>
                    <div className="main-btn">
                      <a href="#3">Read More</a>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="right-image">
                    <img data-src='assets/img/about_image.jpg' className='lazy-load-deferred' alt=""/>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="slide lazy-load-deferred" id={3} data-background-image="assets/img/third_bg.jpg" >
            <div className="content third-content">
              <div className="container-fluid">
                <div className="col-md-12">
                  <div className="row">
                    <div className="first-section">
                      <div className="container-fluid">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="left-content">
                              <h2>Web Development</h2>
                              <p>
                                Saya telah mengembangkan berbagai website mulai dari
                                sistem Inventory &amp; POS, CRM, hingga custom web apps
                                sesuai kebutuhan klien. Dengan belajar pada setiap
                                project yang dirancang untuk membantu bisnis lebih
                                efisien dan produktif.
                              </p>
                              <div className="main-btn">
                                <a href="#6">View More</a>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="right-image">
                              <img data-src='assets/img/p1.png' className='lazy-load-deferred' alt="first service" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="second-section">
                      <div className="container-fluid">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="left-image">
                              <img data-src="assets/img/p2.png" className='lazy-load-deferred' alt="second service" />
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="right-content">
                              <h2>UI/UX Design</h2>
                              <p>
                                Menggabungkan kreativitas dengan fungsionalitas, saya
                                merancang tampilan antarmuka dan pengalaman pengguna
                                yang intuitif. Tools seperti Figma &amp; Canva saya
                                gunakan untuk menciptakan desain yang tidak hanya
                                menarik, tetapi juga user-friendly.
                              </p>
                              <div className="main-btn">
                                <a href="#7">View More</a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="first-section" style={{ marginTop: 30 }}>
                      <div className="container-fluid">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="left-content" style={{}}>
                              <h2>Data Analytics</h2>
                              <p>
                                Data adalah kunci pengambilan keputusan yang tepat.
                                Dengan pemrograman python, PowerBI dan tools analitik
                                lainnya, saya mengubah data mentah menjadi insight yang
                                mudah dipahami, membantu perusahaan memetakan strategi
                                dan memahami performa bisnis secara menyeluruh.
                              </p>
                              <div className="main-btn">
                                <a href="#8">View More</a>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="right-image">
                              <img data-src="assets/img/p3.png" className='lazy-load-deferred' alt="first service" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="second-section">
                      <div className="container-fluid">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="left-image">
                              <img data-src="assets/img/p4.png" className='lazy-load-deferred' alt="second service" />
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="right-content">
                              <h2>Software &amp; Mobile Apps</h2>
                              <p>
                                Saya juga mengembangkan aplikasi berbasis software dan
                                mobile. Mulai dari aplikasi sederhana dan terus
                                berprogres untuk membuat aplikasi-aplikasi yang menjawab
                                permasalahan pengguna
                              </p>
                              <div className="main-btn">
                                <a href="#9">View More</a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="first-section" style={{ marginTop: 30 }}>
                      <div className="container-fluid">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="left-content">
                              <h2>Creative Design</h2>
                              <p>
                                Selain programming, saya juga mengeksplorasi dunia
                                desain kreatif. Dari poster, konten media sosial, hingga
                                desain branding, saya menghadirkan visual yang
                                komunikatif dan estetik untuk mendukung identitas
                                digital dan promosi bisnis.
                              </p>
                              <div className="main-btn">
                                <a href="#10">View More</a>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="right-image">
                              <img data-src="assets/img/p5.png" className='lazy-load-deferred' alt="first service" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="slide lazy-load-deferred" id={4} data-background-image="assets/img/fourth_bg.jpg">
            <div className="content second-content">
              <div className="container-fluid">
                <div className="col-md-6">
                  <div className="left-content">
                    <h2> Skripsi - S1</h2>
                    <p>
                      <b>
                        Integrasi <i>CodeBERT</i> untuk Peningkatan Keamanan dalam
                        <i>CI/CD Pipeline</i> pada Proses <i>Deployment</i> Aplikasi Ke
                        <i>Cloud</i>
                      </b>
                    </p>
                    <p style={{ textAlign: "justify" }}>
                      Transformasi digital dan adopsi <i>cloud computing</i> telah
                      mendorong penggunaan metode
                      <i>Continuous Integration/Continuous Deployment (CI/CD)</i> dalam
                      proses pengembangan dan <i>deployment</i> aplikasi. Namun, praktik
                      CI/CD konvensional masih memiliki kelemahan dalam aspek keamanan
                      karena sebagian besar pengujian hanya berfokus pada validasi
                      fungsionalitas. Penelitian ini mengusulkan integrasi model
                      kecerdasan buatan <i>CodeBERT</i> dalam <i>pipeline CI/CD </i>
                      untuk meningkatkan keamanan aplikasi sebelum di-<i>deploy</i> ke
                      <i>cloud</i>. <i>CodeBERT</i> digunakan untuk mendeteksi
                      kerentanan dalam kode sumber secara otomatis, termasuk klasifikasi
                      tingkat keparahan (<i>severity</i>) dan jenis kerentanan (
                      <i>vulnerability type</i>). <i>Dataset</i> berbasis CVE digunakan
                      untuk pelatihan model dengan pendekatan <i>multi-task learning</i>
                      . Sistem diuji menggunakan <i>platform GitHub Actions</i> dan
                      <i>Firebase</i> sebagai lingkungan pengembangan dan
                      <i>deployment</i>. Hasil pengujian menunjukkan bahwa model
                      <i>CodeBERT</i> mampu mencapai akurasi sebesar 80.6% untuk
                      klasifikasi <i>severity</i> dan 76.0% untuk klasifikasi jenis
                      kerentanan. Penelitian ini membuktikan bahwa integrasi AI seperti
                      <i>CodeBERT</i> dalam <i>pipeline CI/CD</i> dapat memperkuat
                      keamanan secara proaktif dan efisien dalam proses <i>DevOps</i>
                      berbasis <i>cloud</i>.
                    </p>
                    <div className="main-btn">
                      <a
                        href="https://repositori.usu.ac.id/handle/123456789/106572"
                        target="_blank" rel="noopener noreferrer"
                      >
                        Read More
                      </a>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="right-image">
                    <img data-src="assets/img/cicd.png" className='lazy-load-deferred' alt="" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="slide lazy-load-deferred" id={5} data-background-image="assets/img/fifth_bg.jpg">
            <div className="content fifth-content">
              <div className="container-fluid">
                <div className="col-md-6">
                  <div id="map">
                    <iframe
                      title="Kodeku location map - Medan"
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2815.7762996623896!2d98.6599704224909!3d3.5623630811944085!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30312fdf86e5a4dd%3A0x6820ae59f0ff0461!2sHM75%2B3W9%2C%20Padang%20Bulan%2C%20Kec.%20Medan%20Baru%2C%20Kota%20Medan%2C%20Sumatera%20Utara%2020222!5e0!3m2!1sid!2sid!4v1756912980377!5m2!1sid!2sid"
                      width="100%"
                      height="500px"
                      frameBorder={0}
                      style={{ border: 0 }}
                      allowFullScreen=""
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <form onSubmit={handleSubmit} id="contact" action="" method="post">
                      <div className="row">
                          <div className="col-md-12">
                              <fieldset>
                                  <h2 style={{ color: "rgb(238, 238, 238)", marginBottom: "5%" }}>
                                      Contact me via WhatsApp
                                  </h2>
                              </fieldset>
                          </div>
                          
                          {/* Input Name */}
                          <div className="col-md-12">
                              <fieldset>
                                  <input
                                      name="name"
                                      type="text"
                                      className="form-control"
                                      id="name"
                                      placeholder="Your name..."
                                      required=""
                                      // Tambahkan value dan onChange handler
                                      value={formData.name}
                                      onChange={handleChange}
                                  />
                              </fieldset>
                          </div>
                          
                          {/* Input Subject */}
                          <div className="col-md-12">
                              <fieldset>
                                  <input
                                      name="subject"
                                      type="text"
                                      className="form-control"
                                      id="subject"
                                      placeholder="Subject..."
                                      required=""
                                      // Tambahkan value dan onChange handler
                                      value={formData.subject}
                                      onChange={handleChange}
                                  />
                              </fieldset>
                          </div>
                          
                          {/* Input Message */}
                          <div className="col-md-12">
                              <fieldset>
                                  <textarea
                                      name="message"
                                      rows={6}
                                      className="form-control"
                                      id="message"
                                      placeholder="Your message..."
                                      required=""
                                      // Hapus defaultValue={""} dan ganti dengan value dan onChange
                                      value={formData.message}
                                      onChange={handleChange}
                                  />
                              </fieldset>
                          </div>
                          
                          {/* Submit Button */}
                          <div className="col-md-12">
                              <fieldset>
                                  <button type="submit" id="form-submit" className="btn">
                                      Send Now
                                  </button>
                              </fieldset>
                          </div>
                      </div>
                  </form>
                </div>
                
              </div>
            </div>
          </div>
          <div className="slide lazy-load-deferred" id={6} data-background-image="assets/img/fourth_bg.jpg">
            <div className="content fourth-content">
              <div className="container-fluid">
                <div className="row">
                  <div className="col-md-12 text-center" style={{ marginBottom: 40 }}>
                    <h2
                      style={{
                        fontSize: 32,
                        textTransform: "uppercase",
                        fontWeight: 700,
                        color: "#fff",
                        letterSpacing: 1,
                        borderBottom: "2px solid #fff",
                        display: "inline-block",
                        paddingBottom: 10
                      }}
                    >
                      My Website Projects
                    </h2>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/MyPos-L.jpg" data-lightbox="image-1">
                        <div className="hover-effect">
                          <div className="hover-content">
                            <h2>
                                MyPOS
                            </h2>
                            <p>
                              Web aplikasi point of sale untuk mengelola stok barang,
                              transaksi penjualan, dan laporan inventori.
                            </p>
                          </div>
                        </div></a>
                        <div className="image">
                          <img data-src="assets/img/MyPos.jpg" className='lazy-load-deferred' alt=''/>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/WhatsAppme-L.jpg" data-lightbox="image-1">
                        <div className="hover-effect">
                          <div className="hover-content">
                            <h2>
                                WhatsAppme
                            </h2>
                            <p>
                              Web untuk generate Custome-URL dan QR-Code
                              link WhatsApp agar pengguna bisa chat tanpa
                              menyimpan nomor.
                            </p>
                          </div>
                        </div></a>
                        <div className="image">
                          <img data-src="assets/img/Whatsappme.jpg" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/DanaSiswa-L.jpg" data-lightbox="image-1">
                        <div className="hover-effect">
                          <div className="hover-content">
                            <h2>
                                Dana-Siswa
                            </h2>
                            <p>
                              Web manajemen tabungan siswa yang membantu pencatatan dan
                              tips menabung.
                            </p>
                          </div>
                        </div></a>
                        <div className="image">
                          <img data-src="assets/img/DanaSiswa.jpg" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/WebKontraktor-L.jpg" data-lightbox="image-1">
                        <div className="hover-effect">
                          <div className="hover-content">
                            <h2>
                                WebKontraktor
                            </h2>
                            <p>
                              Web perusahaan kontraktor untuk menampilkan layanan,
                              manajemen proyek, dan informasi perusahaan.
                            </p>
                          </div>
                        </div></a>
                        <div className="image">
                          <img data-src="assets/img/Webkontraktor.jpg" className='lazy-load-deferred' alt=''/>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/Tourism-L.jpg" data-lightbox="image-1">
                        <div className="hover-effect">
                          <div className="hover-content">
                            <h2>
                                Tourism
                            </h2>
                            <p>
                              Web rekomendasi wisata berbasis RDF &amp; DBpedia yang
                              menampilkan informasi destinasi, deskripsi, gambar, dan
                              peta.
                            </p>
                          </div>
                        </div></a>
                        <div className="image">
                          <img data-src="assets/img/Tourism.jpg" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/StockBarang-L.jpg" data-lightbox="image-1">
                        <div className="hover-effect">
                          <div className="hover-content">
                            <h2>
                                StockBarang
                            </h2>
                            <p>
                              Web manajemen stok sederhana dengan login admin/user untuk
                              mencatat dan memantau ketersediaan barang.
                            </p>
                          </div>
                        </div></a>
                        <div className="image">
                          <img data-src="assets/img/Stockbarang.jpg" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="slide" id={7}>
            <div className="content fourth-content">
              <div className="container-fluid">
                <div className="row">
                  <div className="col-md-12 text-center" style={{ marginBottom: 40 }}>
                    <h2
                      style={{
                        fontSize: 32,
                        textTransform: "uppercase",
                        fontWeight: 700,
                        color: "#fff",
                        letterSpacing: 1,
                        borderBottom: "2px solid #fff",
                        display: "inline-block",
                        paddingBottom: 10
                      }}
                    >
                      My UI/UX Design Projects
                    </h2>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/figma3.png" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>Cousine Catering</h2>
                              <p>
                                Desain UI/UX Aplikasi Mobile Pemesanan Catering Online.
                              </p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/figma3.png" className='lazy-load-deferred' alt=''/>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/figma1.png" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>Jasa Kontraktor</h2>
                              <p>
                                Desain UI/UX Aplikasi Web/Desktop Pengelolaan Proyek
                                Kontraktor
                              </p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/figma1.png" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/figma5.png" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>Capylearn</h2>
                              <p>
                                Desain UI/UX Aplikasi mobile interaktif belajar
                                anak-anak.
                              </p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/figma5.png" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/figma4.png" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>GetJob App</h2>
                              <p>
                                Desain UI/UX Aplikasi mobile untuk Persiapan mencari
                                pekerjaan serta layanan pengaduan kerja.
                              </p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/figma4.png" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/figma2.png" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>ColorCraft</h2>
                              <p>
                                Desain UI/UX Aplikasi mobile Toko Preset Foto dan
                                editing/
                              </p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/figma2.png" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="slide" id={8}>
            <div className="content fourth-content">
              <div className="container-fluid">
                <div className="row">
                  <div className="col-md-12 text-center" style={{ marginBottom: 40 }}>
                    <h2
                      style={{
                        fontSize: 32,
                        textTransform: "uppercase",
                        fontWeight: 700,
                        color: "#fff",
                        letterSpacing: 1,
                        borderBottom: "2px solid #fff",
                        display: "inline-block",
                        paddingBottom: 10
                      }}
                    >
                      My Data Analytics Projects
                    </h2>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/powerBI1.png" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>Dashboard Data DTS</h2>
                              <p>
                                Dashboard Analisis Data DTS 2024: Visualisasi interaktif
                                akademi, pelatihan, dan persebaran peserta menggunakan
                                Power BI.
                              </p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/powerBI1.png" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="slide" id={9}>
            <div className="content fourth-content">
              <div className="container-fluid">
                <div className="row">
                  <div className="col-md-12 text-center" style={{ marginBottom: 40 }}>
                    <h2
                      style={{
                        fontSize: 32,
                        textTransform: "uppercase",
                        fontWeight: 700,
                        color: "#fff",
                        letterSpacing: 1,
                        borderBottom: "2px solid #fff",
                        display: "inline-block",
                        paddingBottom: 10
                      }}
                    >
                      My Software &amp; Mobile Apps Projects
                    </h2>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/first_big_item.jpg" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>NoteList</h2>
                              <p>Aplikasi pentatatan pribadi sederhana.</p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/first_item.jpg" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/second_big_item.jpg" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>CashFlow</h2>
                              <p>Aplikasi untuk mencatat uang masuk dan keluar.</p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/second_item.jpg" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/third_big_item.jpg" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>Dapoer</h2>
                              <p>Aplikasi untuk menampilkan buku menu makanan.</p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/third_item.jpg" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="slide" id={10}>
            <div className="content fourth-content">
              <div className="container-fluid">
                <div className="row">
                  <div className="col-md-12 text-center" style={{ marginBottom: 40 }}>
                    <h2
                      style={{
                        fontSize: 32,
                        textTransform: "uppercase",
                        fontWeight: 700,
                        color: "#fff",
                        letterSpacing: 1,
                        borderBottom: "2px solid #fff",
                        display: "inline-block",
                        paddingBottom: 10
                      }}
                    >
                      My Creative Design Projects
                    </h2>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/canva1.png" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>Social Media Post Design</h2>
                              <p>
                                Karya desain visual untuk konten sosial media yang
                                modern, menarik, dan interaktif
                              </p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/canva1.png" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/canva2.png" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>Poster &amp; Banner Design</h2>
                              <p>
                                Desain poster dan banner kreatif untuk promosi event,
                                bisnis, maupun personal branding.
                              </p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/canva2.png" className='lazy-load-deferred' alt='' />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-sm-6">
                    <div className="item">
                      <div className="thumb">
                        <a href="assets/img/proteus1.jpeg" data-lightbox="image-1">
                          <div className="hover-effect">
                            <div className="hover-content">
                              <h2>RFID Parking Gate</h2>
                              <p>
                                Desain elektornikal dengan Proteus untuk RFID Parking
                                Gate System.
                              </p>
                            </div>
                          </div>
                        </a>
                        <div className="image">
                          <img data-src="assets/img/proteus1.jpeg" className='lazy-load-deferred'  alt=''/>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

                
        <div className="footer">
          <div className="content">
              <p>Copyright &copy; 2025 Kodeku.site</p>
          </div>
        </div>


    </div>
  )
}
