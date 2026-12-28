// src\components\pages\UserPanel\LandingPage\Comparison\index.jsx
import React from 'react';
import './comparison.scss';

export default function Comparison() {
    return (
        <section className="comparison_section">
            <h2 className="section_title">Why Star Promotions?</h2>
            <div className="table_wrap">
                <table>
                    <thead>
                        <tr>
                            <th>What you get</th>
                            <th className="star_col">Star</th>
                            <th>Typical supplier</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Wholesale pricing + low price guarantee</td>
                            <td className="star_col highlight">Yes</td>
                            <td>Varies</td>
                        </tr>
                        <tr>
                            <td>100% product quality guarantee</td>
                            <td className="star_col highlight">Yes</td>
                            <td>Varies</td>
                        </tr>
                        <tr>
                            <td>In-house branding</td>
                            <td className="star_col highlight">Yes</td>
                            <td>Often outsourced</td>
                        </tr>
                        <tr>
                            <td>Free artwork proof before production</td>
                            <td className="star_col highlight">Yes</td>
                            <td>Varies</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    );
};