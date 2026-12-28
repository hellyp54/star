// src\components\pages\UserPanel\LandingPage\FAQ\index.jsx
import React, { useState } from 'react';
import './faq.scss';

export default function FAQ() {
    const [openIdx, setOpenIdx] = useState(null);

    // Converted to array of objects with dummy answers
    const faqs = [
        {
            question: "What is the minimum order?",
            answer: "The minimum order quantity depends on the specific item, but typically starts at 50 units for most promotional products. Check the individual product details for exact numbers."
        },
        {
            question: "Can I have multiple color options for a single product?",
            answer: "Yes! You can have multiple color options for a single product, provided that the specific item is available in different color options."
        },
        {
            question: "How does the artwork proof work?",
            answer: "Once you send us your logo, our design team will create a digital mockup showing exactly how your product will look. We will not start production until you approve this proof."
        },
        {
            question: "What is the last order date for Christmas?",
            answer: "To guarantee delivery before the Christmas break, we strongly recommend placing your orders by mid-November. Cut-off dates vary slightly by product category."
        },
        {
            question: "Can you match a product I have seen elsewhere?",
            answer: "Absolutely. If you have a photo or a link to a product you love, send it to us. Our sourcing team is highly experienced in tracking down exact matches or great alternatives."
        },
        {
            question: "Is there a cost to get a quote?",
            answer: "No, all of our quotes and initial digital artwork proofs are 100% free with absolutely no obligation to proceed."
        }
    ];

    const toggle = (idx) => setOpenIdx(openIdx === idx ? null : idx);

    // Splitting array into two columns as per original structure
    const col1 = faqs.slice(0, 3);
    const col2 = faqs.slice(3, 6);

    return (
        <section className="faq_section">
            <h2 className="section_title">Frequently asked questions</h2>
            <div className="faq_grid">
                <div className="faq_col">
                    {col1.map((item, i) => (
                        <div key={i} className={`faq_item ${openIdx === i ? 'open' : ''}`} onClick={() => toggle(i)}>
                            <div className="faq_question">
                                {item.question}
                                <span className="icon">{openIdx === i ? '−' : '+'}</span>
                            </div>
                            <div className="faq_answer">
                                <p>{item.answer}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="faq_col">
                    {col2.map((item, i) => {
                        const idx = i + 3;
                        return (
                            <div key={idx} className={`faq_item ${openIdx === idx ? 'open' : ''}`} onClick={() => toggle(idx)}>
                                <div className="faq_question">
                                    {item.question}
                                    <span className="icon">{openIdx === idx ? '−' : '+'}</span>
                                </div>
                                <div className="faq_answer">
                                    <p>{item.answer}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}