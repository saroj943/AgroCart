import React from 'react'
import { footerStyles } from '../assets/dummyStyles'
import { FaEnvelope, FaFacebookF, FaInstagram, FaMapMarkerAlt, FaTwitter, FaYoutube, FaPhone, FaBookmark } from 'react-icons/fa';
import { FiLink } from 'react-icons/fi';
import { BsTelephone } from 'react-icons/bs';
import { BiMailSend } from 'react-icons/bi';

const Footer = () => {
    const socialLinks = [
        {
            icon: FaFacebookF,
            url: 'https://www.facebook.com/'
        },
        {
            icon: FaTwitter,
            url: 'https://twitter.com/'
        },
        {
            icon: FaInstagram,
            url: 'https://www.instagram.com/'
        },
        {
            icon: FaYoutube,
            url: 'https://www.youtube.com/'
        }
    ];
    
    return (
        <footer className={footerStyles.footer}>
            <div className={footerStyles.topBorder} />

            <div className={`${footerStyles.floatingShape} -top-24 -right-24 w-80 h-80 opacity-20`}></div>
            <div className={`${footerStyles.floatingShape} -bottom-40 -left-24 w-96 h-96 opacity-15 animation-delay-2000`}></div>
            <div className={`${footerStyles.floatingShape} top-1/4 left-1/3 w-64 h-64 bg-emerald-600 opacity-10 animate-pulse animation-delay-1000`}></div>

            <div className={footerStyles.container}>
                <div className={footerStyles.grid}>
                    {/* BRAND */}
                    <div>
                        <h2 className={footerStyles.brandTitle}>
                            Agro<span className={footerStyles.brandSpan}>Cart</span>
                        </h2>
                        <p className={footerStyles.brandText}>
                            Bringing you the freshest produce since 2025. Our mission is to deliver farm-fresh goodness straight to your doorsteps.
                        </p>
                        <div className='space-x-3 flex'>
                            {socialLinks.map((social, idx) =>(
                                <a href={social.url} key={idx}
                                target='_blank' rel="noopener noreferrer" aria-label={`Visit our ${social.icon.name.replace('Fa','')} page`} className={footerStyles.socialLink}>
                                    <social.icon className={footerStyles.socialIcon}/>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* QUICK LINKS */}
                    <div>
                        <h3 className={footerStyles.sectionTitle}>
                            <FiLink className={footerStyles.sectionIcon} />Quick Links
                        </h3>
                        <ul className={footerStyles.linkList}>
                            {['Home', 'Items', 'Contact','About','My Orders'].map((item, idx) =>(
                                <li key={idx}>
                                    <a href={item === 'Home' ? '/' :`/${item.toLowerCase()}`} className={footerStyles.linkItem}>
                                    <span className={footerStyles.linkBullet}></span>{item}</a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* CONTACT INFO */}
                    <div>
                    <h3 className={footerStyles.sectionTitle}>
                        <BsTelephone className={footerStyles.sectionIcon} />Contact Us
                    </h3>
                    <ul className='space-y-4 text-sm sm:text-base'>
                        <li className={footerStyles.contactItem}>
                            <div className={footerStyles.contactIconContainer}>
                                <FaMapMarkerAlt className={footerStyles.contactIcon} />
                            </div>
                            <div>
                                <p>Jarankhu-08, Tarkeshwor, Kathmandu, Nepal</p>
                            </div>
                        </li>
                        <li className={footerStyles.contactItem}>
                            <div className={footerStyles.contactIconContainer}>
                                <FaPhone className={footerStyles.contactIcon} />
                            </div>
                            <div>
                                <p>+977-9869133121/ 9765835929</p>
                            </div>
                        </li>
                        <li className={footerStyles.contactItem}>
                            <div className={footerStyles.contactIconContainer}>
                                <FaEnvelope className={footerStyles.contactIcon} />
                            </div>
                            <div>
                                <p>AgroCart94@gmail.com</p>
                            </div>
                        </li>
                    </ul>
                    </div>

                    {/* NEWSLETTER - FIXED FaMail to FaEnvelope */}
                    <div>
                        <h3 className={footerStyles.sectionTitle}>
                            <FaEnvelope className={footerStyles.sectionIcon} /> Newsletter
                        </h3>
                        <p className={footerStyles.newsletterText}>
                            Subscribe to our newsletter for fresh updates, exclusive offers and seasonal recipes!
                        </p>
                        <div className={footerStyles.newsletterForm}>
                            <input type="email" placeholder='Enter Email Address' className={footerStyles.newsletterInput} />

                            <button className={footerStyles.newsletterButton}>
                                <BiMailSend className='mr-2 text-lg' />
                                <span> Subscribe</span>
                            </button>
                        </div>
                        <p className={footerStyles.privacyText}>
                            We respect your privacy. Unsubscribe at any time.
                        </p>
                    </div>
                </div>

                {/* PAYMENT METHODS - REPLACED WITH TEXT LABELS */}
                {/* <div className={footerStyles.paymentSection}>
                    <h4 className={footerStyles.paymentTitle}>
                        <FaBookmark className={footerStyles.paymentIcon} /> We Accept All Major Payment Methods.
                    </h4>
                    <div className="flex flex-wrap justify-center gap-2 mt-4">
                        {['Visa', 'Mastercard', 'PayPal', 'Amex', 'Apple Pay'].map((method, idx) => (
                            <div key={idx} className="bg-emerald-800 px-3 py-1 rounded-lg text-sm text-emerald-200">
                                {method}
                            </div>
                        ))}
                    </div>
                </div> */}
            </div>

            <style>{footerStyles.customCSS}</style>
        </footer>
    )
}

export default Footer