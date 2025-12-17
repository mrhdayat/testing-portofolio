import { NextResponse } from 'next/server'
import puppeteerCore from 'puppeteer-core'
import chromium from '@sparticuz/chromium-min'

// Kita import puppeteer standar hanya untuk local dev
// Gunakan dynamic import agar tidak error di production
const getBrowser = async () => {
  const isProduction = process.env.NODE_ENV === 'production'

  if (isProduction) {
    // --- KONFIGURASI VERCEL (PRODUCTION) ---
    // Load font agar teks terbaca (wajib untuk Vercel)
    await chromium.font('https://raw.githack.com/googlefonts/noto-emoji/main/fonts/NotoColorEmoji.ttf');
    
    return await puppeteerCore.launch({
      args: chromium.args,
      // GANTI defaultViewport dengan nilai manual standar FHD
      defaultViewport: { width: 1920, height: 1080 }, 
      executablePath: await chromium.executablePath('https://github.com/Sparticuz/chromium/releases/download/v119.0.2/chromium-v119.0.2-pack.tar'),
      // GANTI headless dengan nilai boolean true
      headless: true, 
    })
  } else {
    // --- KONFIGURASI LOCALHOST (DEV) ---
    const puppeteer = require('puppeteer')
    return await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { slug } = body

    if (!slug) {
      return NextResponse.json({ error: 'Slug is required' }, { status: 400 })
    }

    // 1. Tentukan URL target (Halaman Print yang kita buat tadi)
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const targetUrl = `${baseUrl}/print/${slug}`

    console.log(`Generating PDF for: ${targetUrl}`)

    // 2. Buka Browser
    const browser = await getBrowser()
    const page = await browser.newPage()

    // 3. Buka Halaman
    // waitUntil: 'networkidle0' berarti tunggu sampai tidak ada download gambar lagi (halaman full load)
    await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 60000 })

    // 4. Generate PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true, // Agar warna background/gambar tercetak
      margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' }, // Full bleed
    })

    await browser.close()

    // 5. Return PDF sebagai response stream
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${slug}.pdf"`,
      },
    })

  } catch (error: any) {
    console.error('PDF Generation Error:', error)
    return NextResponse.json(
      { error: 'Failed to generate PDF', details: error.message }, 
      { status: 500 }
    )
  }
}