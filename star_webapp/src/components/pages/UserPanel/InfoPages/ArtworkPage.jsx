// src\components\pages\UserPanel\InfoPages\ArtworkPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
    FaChevronRight,
    FaPalette,
    FaCut,
    FaPrint,
    FaAward,
    FaCompactDisc,
    FaVectorSquare,
    FaImage,
    FaBezierCurve
} from "react-icons/fa";
import "./infoPages.scss";

const EASE = [0.16, 1, 0.3, 1];

const ARTWORK_SECTIONS = [
    {
        icon: <FaCut />,
        title: "Embroidery",
        items: [
            "Vector created art to size (File formats accepted are Adobe Illustrator, Freehand and CorelDraw - All version 10 or below).",
            "High resolution (at least 300dpi) jpeg clear scan if image to be digitised.",
            "Embroidery disk with stitch count and plot sheet."
        ]
    },
    {
        icon: <FaPrint />,
        title: "Screen Printing / Plastisol",
        items: [
            "Butt registered film positives to exact size emulsion down.",
            "Vector created art to size (File formats accepted are Adobe Illustrator, Freehand and CorelDraw - All version 10 or below)."
        ]
    },
    {
        icon: <FaAward />,
        title: "Pewter Badge",
        items: [
            "Vector created art to size (File formats accepted are Adobe Illustrator, Freehand and CorelDraw - All version 10 or below)."
        ]
    },
    {
        icon: <FaCompactDisc />,
        title: "Transfer Devices",
        items: [
            "Floppy Disks.",
            "Zip Disks (250 Mb) - (Macintosh formatted).",
            "CD - containing Macintosh compatible files."
        ]
    },
    {
        icon: <FaVectorSquare />,
        title: "Corel Draw",
        items: [
            "If vector artwork is created in CorelDraw please export and save it as an Adobe Illustrator format (Version 10 or below) - Choose the Macintosh option.",
            "Convert all text (type) to curves.",
            "We can convert some CorelDraw files here, but it is usually more successful if you convert the file whenever possible."
        ]
    },
    {
        icon: <FaImage />,
        title: "Photoshop or other Photo Editing or Scanning programs",
        text: "Remember to always create/scan art in these programs at a high resolution - at least 300ppi - finished size, in order to get a good quality image. (Be aware that the higher resolution, the larger the file size) Save the files as .tif or .jpg format and retain the high resolution for quality."
    },
    {
        icon: <FaBezierCurve />,
        title: "Adobe Illustrator / Freehand",
        fullSpan: true,
        items: [
            "Vector artwork created in either of these programs should be saved as an .eps.",
            "If you wish to email the file convert all text to paths/outlines and send as an .eps.",
            "If you wish to send the art by disk, remember also to supply the fonts.",
            "We will accept PDF files created and saved in these programs."
        ]
    }
];

export default function ArtworkPage() {
    return (
        <div className="info_page_wrapper">
            <section className="info_hero_band">
                <div className="sp_container">
                    <nav className="info_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <span className="current">Artwork</span>
                    </nav>
                    <motion.div
                        className="info_hero_copy"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="info_kicker">
                            <FaPalette /> Artwork Requirements
                        </span>
                        <h1>Artwork</h1>
                        <p>
                            <strong>Acceptable Formats:</strong> Preferred delivery method of all artwork is
                            a vector created digital file with any type converted to outline/curves.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="info_body_section">
                <div className="sp_container info_stack">
                    <div className="policy_cards_grid">
                        {ARTWORK_SECTIONS.map((sec, idx) => (
                            <motion.article
                                key={sec.title}
                                className={`policy_mini_card ${sec.fullSpan ? "full_span" : ""}`}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: false, amount: "some" }}
                                transition={{ duration: 0.4, delay: (idx % 2) * 0.06, ease: EASE }}
                            >
                                <span className="mini_icon">{sec.icon}</span>
                                <h3>{sec.title}</h3>
                                {sec.text && <p>{sec.text}</p>}
                                {sec.items && (
                                    <ul>
                                        {sec.items.map((line, i) => (
                                            <li key={i}>{line}</li>
                                        ))}
                                    </ul>
                                )}
                            </motion.article>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};