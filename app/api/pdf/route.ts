import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { strategy, memory } = await request.json();

    // Generate HTML for PDF
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 40px;
      color: #333;
      line-height: 1.6;
    }
    h1 {
      color: #7C3AED;
      border-bottom: 3px solid #7C3AED;
      padding-bottom: 10px;
    }
    h2 {
      color: #2563EB;
      margin-top: 30px;
    }
    .section {
      margin-bottom: 30px;
    }
    ul {
      margin: 10px 0;
      padding-left: 20px;
    }
    li {
      margin: 8px 0;
    }
    .footer {
      margin-top: 50px;
      padding-top: 20px;
      border-top: 1px solid #ccc;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <h1>Exilence Growth Blueprint</h1>
  <p>Prepared by Exile - AI Expert Bot</p>
  
  <div class="section">
    <h2>1. Business Summary</h2>
    <p>${strategy.business_summary}</p>
  </div>

  <div class="section">
    <h2>2. Problems Identified</h2>
    <ul>
      ${strategy.key_problems.map((p: string) => `<li>${p}</li>`).join('')}
    </ul>
  </div>

  <div class="section">
    <h2>3. Exilence Services Recommended</h2>
    <ul>
      ${strategy.recommended_systems.map((s: string) => `<li>${s}</li>`).join('')}
    </ul>
  </div>

  <div class="section">
    <h2>4. Expected Outcomes</h2>
    <ul>
      ${strategy.expected_outcomes.map((o: string) => `<li>${o}</li>`).join('')}
    </ul>
  </div>

  <div class="section">
    <h2>5. Implementation Phases</h2>
    <ul>
      ${strategy.implementation_phases.map((p: string, i: number) => `<li>Phase ${i + 1}: ${p}</li>`).join('')}
    </ul>
  </div>

  <div class="section">
    <h2>6. Technical Approach</h2>
    <ul>
      ${strategy.technical_approach.map((a: string) => `<li>${a}</li>`).join('')}
    </ul>
  </div>

  <div class="section">
    <h2>7. Pricing Options</h2>
    <ul>
      ${strategy.pricing_options.map((o: string) => `<li>${o}</li>`).join('')}
    </ul>
  </div>

  <div class="section">
    <h2>8. Success Metrics</h2>
    <ul>
      ${strategy.success_metrics.map((m: string) => `<li>${m}</li>`).join('')}
    </ul>
  </div>

  <div class="footer">
    <p>© ${new Date().getFullYear()} Exilence. All rights reserved.</p>
    <p>exilencegroup@gmail.com | +91 9313020476 | https://exilence.tech</p>
  </div>
</body>
</html>`;

    // For now, return HTML that can be printed to PDF
    // In production, you'd use Puppeteer or similar to generate actual PDF
    return NextResponse.json({ html, success: true });
  } catch (error) {
    console.error("PDF API error:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
