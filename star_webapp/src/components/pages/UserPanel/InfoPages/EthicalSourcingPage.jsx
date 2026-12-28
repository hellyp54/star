// src\components\pages\UserPanel\InfoPages\EthicalSourcingPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
    FaChevronRight,
    FaHandshake,
    FaSearchLocation,
    FaShieldAlt,
    FaUsers,
    FaUserCheck,
    FaChild,
    FaBan,
    FaPassport,
    FaHardHat,
    FaClock,
    FaMoneyBillWave,
    FaBriefcase,
    FaFilePdf
} from "react-icons/fa";
import "./infoPages.scss";

const EASE = [0.16, 1, 0.3, 1];

const ETHICAL_STANDARDS = [
    {
        icon: <FaSearchLocation />,
        title: "Pre-Inspection",
        fullSpan: true,
        paragraphs: [
            "Prior to working with or investing in any factory/production facility our Production Manager (also a Trade-Bags Company Director) will personally inspect the facility. Most inspections are random (unannounced) to ensure that the facility can be viewed in operation, rather than in presentation-mode.",
            "Also, to be sure about any facility we will ensure that we see one of our orders on the production floor because on some occasions the facility presented by the supplier may not actually be the facility used for production.",
            "We need to be sure that our supply partners are adhering to our standards and the only way to do this is turn-up."
        ]
    },
    {
        icon: <FaShieldAlt />,
        title: "Preferred Suppliers",
        paragraphs: [
            "Must comply with relevant laws, regulations treaties, covenants or other agreements, such as the International Labour Organisation (ILO) standards. Our suppliers must demonstrate a commitment to implementing policies and practices consistent with our own."
        ]
    },
    {
        icon: <FaUsers />,
        title: "Labour Standards",
        paragraphs: [
            "We expect suppliers to have sound labour practices; we expect them to treat their employees fairly, in accordance with local laws and regulations relating to labour and employment."
        ]
    },
    {
        icon: <FaUserCheck />,
        title: "Employment is Freely Chosen",
        paragraphs: [
            "Suppliers will not use forced, bonded or involuntary labour (prison labour). Workers must not be required to lodge ‘deposits’ or their identity papers with employers; they must be free to leave once their shift ends, or after giving their employer reasonable notice."
        ]
    },
    {
        icon: <FaChild />,
        title: "Child Labour",
        paragraphs: [
            "Suppliers shall not use child labour. ‘Child’ is defined as a person who is younger than the local legal age for completing compulsory education. Suppliers shall verify the age of their workers and maintain copies of their workers’ proof of age. Suppliers shall follow all applicable laws, regulations and the ILO standards regarding working hours and conditions for all employees."
        ]
    },
    {
        icon: <FaBan />,
        title: "Involuntary Labour",
        paragraphs: [
            "Suppliers shall not use involuntary labour. ‘Involuntary Labour’ is defined as work or services extracted from any person under threat or penalty of its non-performance, and for which the worker does not offer himself or herself voluntarily. It includes all manner of prison, bonded, indentured and forced labour. Workers must be free to leave once their shift ends and free to leave their employment after reasonable notice."
        ]
    },
    {
        icon: <FaPassport />,
        title: "Immigration Law Compliance",
        paragraphs: [
            "Suppliers shall only employ workers who have a legal right to work, including workers obtained through an employment agency. Workers’ legal rights to work must be validated by reviewing original documentation prior to commencement of work."
        ]
    },
    {
        icon: <FaHardHat />,
        title: "Working Conditions are Safe and Hygienic",
        paragraphs: [
            "Suppliers shall provide a safe and hygienic working environment. They shall also provide continuous monitoring to ensure compliance with applicable legislation, regulations and the ILO standards. Suppliers shall ensure that personal protective safety equipment is available and that workers are adequately trained in its use. Safeguards on machinery must meet or exceed local laws, and workers shall be provided with all appropriate protective equipment."
        ]
    },
    {
        icon: <FaClock />,
        title: "Working Hours",
        paragraphs: [
            "All working hours will comply with national laws and benchmark industry standards, whichever affords greater protection. Overtime work should be voluntary, and overtime should not be requested on a regular basis. Suppliers shall guarantee breaks and days off in compliance with applicable law."
        ]
    },
    {
        icon: <FaMoneyBillWave />,
        title: "Wages and Benefits",
        paragraphs: [
            "Suppliers shall provide wages and benefits that comply with all local laws and regulations or match prevailing local manufacturing or industry rates, whichever is higher. Overtime pay shall be calculated at the legally required rate, regardless of whether workers are compensated hourly or by piece rate."
        ]
    },
    {
        icon: <FaBriefcase />,
        title: "Regular Employment is Provided",
        fullSpan: true,
        paragraphs: [
            "To every extent possible, suppliers must ensure that all work is performed according to a recognised employment relationship established through national law and practices. Obligations to employees still apply even if employees:"
        ],
        bullets: [
            "work under apprenticeship schemes where there is no real intent to impart skills or provide regular employment",
            "work under labour-only contracts",
            "work from home",
            "are required to sign and re-sign fixed-term contracts of employment"
        ]
    }
];

const POLICY_ATTACHMENTS = [
    {
        title: "Social Compliance Statement 2020",
        href: "https://www.starpromotions.com.au/images/uploaded/Social%20Compliance%20Statement%202020.pdf"
    },
    {
        title: "Trends Sedex Declaration",
        href: "https://www.starpromotions.com.au/images/uploaded/TRENDS SEDEX Declaration.pdf"
    },
    {
        title: "Trends Modern Slavery Policy",
        href: "https://www.starpromotions.com.au/images/uploaded/TRENDS - Modern Slavery Policy.pdf"
    }
];

export default function EthicalSourcingPage() {
    return (
        <div className="info_page_wrapper">
            <section className="info_hero_band">
                <div className="sp_container">
                    <nav className="info_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <span className="current">Ethical Sourcing Policy</span>
                    </nav>
                    <motion.div
                        className="info_hero_copy"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="info_kicker">
                            <FaHandshake /> Ethical Conduct
                        </span>
                        <h1>Ethical Sourcing Policy</h1>
                        <p>
                            We’re committed to maintaining our leadership role in our industry, by subscribing
                            to high standards of ethical conduct. We continually seek to ensure that the
                            products and services we source are ethically produced.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="info_body_section">
                <div className="sp_container info_stack">
                    <div className="policy_cards_grid">
                        {ETHICAL_STANDARDS.map((item, idx) => (
                            <motion.article
                                key={item.title}
                                className={`policy_mini_card ${item.fullSpan ? "full_span" : ""}`}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: false, amount: "some" }}
                                transition={{ duration: 0.4, delay: (idx % 2) * 0.05, ease: EASE }}
                            >
                                <span className="mini_icon">{item.icon}</span>
                                <h3>{item.title}</h3>
                                {item.paragraphs.map((p, i) => (
                                    <p key={i}>{p}</p>
                                ))}
                                {item.bullets && (
                                    <ul>
                                        {item.bullets.map((b, i) => (
                                            <li key={i}>{b}</li>
                                        ))}
                                    </ul>
                                )}
                            </motion.article>
                        ))}
                    </div>

                    {/* PDF Attachments */}
                    <motion.div
                        className="info_card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <div className="card_section_head">
                            <div className="head_left">
                                <span className="head_icon">
                                    <FaFilePdf />
                                </span>
                                <div>
                                    <h2>Policy Attachments</h2>
                                    <small>
                                        Please find the attached files regarding the policy in the attachments
                                        below
                                    </small>
                                </div>
                            </div>
                        </div>

                        <div className="attachments_grid">
                            {POLICY_ATTACHMENTS.map((doc) => (
                                <a
                                    key={doc.title}
                                    href={doc.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="pdf_attachment_card"
                                >
                                    <span className="pdf_ico">
                                        <FaFilePdf />
                                    </span>
                                    <div className="pdf_meta">
                                        <strong>{doc.title}</strong>
                                        <span>Download PDF Document</span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};