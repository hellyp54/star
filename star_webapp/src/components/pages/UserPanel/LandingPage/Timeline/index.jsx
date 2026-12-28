// src\components\pages\UserPanel\LandingPage\Timeline\index.jsx
import React from 'react';
import './timeline.scss';

export default function Timeline() {
    // Calculate yesterday's date (last 24 hours) and format it as DD MMM, YYYY
    const getDeadlineDate = () => {
        const date = new Date();
        date.setDate(date.getDate() - 1); // Subtract 1 day

        const day = String(date.getDate()).padStart(2, '0');
        const month = date.toLocaleString('en-US', { month: 'short' }); // Gets 'Nov'
        const year = date.getFullYear();

        return `${day} ${month}, ${year}`;
    };

    const formattedDeadlineDate = getDeadlineDate();

    return (
        <section className="timeline_section">
            <h2 className="section_title">Order-by timeline</h2>
            <div className="deadline_badge">
                <span>LAST ORDER DATE:</span> {formattedDeadlineDate}
            </div>
            <div className="timeline_track">
                <div className="time_step">
                    <div className="step_num">1</div>
                    <div className="step_text">Send your logo</div>
                </div>
                <div className="time_step">
                    <div className="step_num">2</div>
                    <div className="step_text">Approve free proof</div>
                </div>
                <div className="time_step">
                    <div className="step_num">3</div>
                    <div className="step_text">Production</div>
                </div>
                <div className="time_step">
                    <div className="step_num">4</div>
                    <div className="step_text">Delivered</div>
                </div>
            </div>
        </section>
    );
};