// মোবাইল মেনু টোগল
const navSlide = () => {
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-links li');

    burger.addEventListener('click', () => {
        nav.classList.toggle('nav-active');

        // লিংক অ্যানিমেশন
        navLinks.forEach((link, index) => {
            if (link.style.animation) {
                link.style.animation = '';
            } else {
                link.style.animation = `navLinkFade 0.5s ease forwards ${index / 7 + 0.3}s`;
            }
        });

        // বার্গার অ্যানিমেশন
        burger.classList.toggle('toggle');
    });
};

navSlide();

// যোগাযোগ ফর্ম সাবমিট হ্যান্ডলিং
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;

    alert(`ধন্যবাদ ${name}! আপনার বার্তা পাঠানো হয়েছে।\nইমেইল: ${email}\nবার্তা: ${message}`);

    contactForm.reset();
});

// স্ক্রিল করলে ন্যাভবার স্টাইল পরিবর্তন
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.padding = '10px 20px';
        navbar.style.boxShadow = '0 5px 20px rgba(0,0,0,0.15)';
    } else {
        navbar.style.padding = '15px 20px';
        navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
    }
});