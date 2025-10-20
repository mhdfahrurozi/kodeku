
        document.addEventListener('DOMContentLoaded', function() {
                const contactForm = document.getElementById('contact');
                
                contactForm.addEventListener('submit', function(e) {
                    e.preventDefault();
                    
                    // Get value dari form
                    const name = document.getElementById('name').value.trim();
                    const subject = document.getElementById('subject').value.trim();
                    const message = document.getElementById('message').value.trim();
                    
                    // Validasi form
                    if (!name || !subject || !message) {
                        alert('Harap isi semua field yang diperlukan.');
                        return;
                    }
                    
                    // Format pesan WhatsApp
                    const formattedMessage = `Halo, saya ${name}.\n\nSaya ingin membahas: ${subject}.\n\nPesan saya:\n${message}`;
                    
                    // Encode pesan untuk URL
                    const encodedMessage = encodeURIComponent(formattedMessage);
                    
                    const phoneNumber = "6282371720972"; 
                    
                    // Membuka WhatsApp dengan pesan yang sudah diformat
                    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
                });
            });