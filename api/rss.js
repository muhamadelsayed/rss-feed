const axios = require('axios');
const cheerio = require('cheerio');

export default async function handler(req, res) {
    try {
        // جلب صفحة المدونة من سنديان
        const { data } = await axios.get('https://www.muhammedsleem.com/blogs');
        const $ = cheerio.load(data);
        const articles = [];

        // استخراج البيانات بدقة (بناءً على بنية سنديان)
        $('a[href*="/blogs/"]').each((i, el) => {
            const link = $(el).attr('href');
            if (link.split('/').filter(Boolean).length < 3) return;

            const container = $(el).closest('div');
            const title = container.find('h2, h4').text().trim();
            const desc = container.find('p').text().trim();

            if (title && !articles.some(a => a.link === link)) {
                articles.push({ title, link: `https://www.muhammedsleem.com${link}`, desc });
            }
        });

        // بناء الـ XML
        let rssXml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>
            <title>مدونة محمد سليم</title>
            <link>https://www.muhammedsleem.com/blogs</link>
            <description>RSS Feed Feed</description>
            ${articles.map(a => `
            <item>
                <title><![CDATA[${a.title}]]></title>
                <link>${a.link}</link>
                <description><![CDATA[${a.desc}]]></description>
            </item>`).join('')}
        </channel></rss>`;

        // إرسال الرد بـ Header صحيح (XML)
        res.setHeader('Content-Type', 'text/xml');
        res.status(200).send(rssXml);
    } catch (e) {
        res.status(500).send("Error generating feed");
    }
}