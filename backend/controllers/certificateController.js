const pool = require('../db/test-connection');
const PDFDocument = require('pdfkit');

// 1. Claim certificate: only allowed when the saved reading time (stored by /api/progress)
//    reaches the minutes the admin set. The client-sent minutes are NOT trusted.
exports.claimCertificate = async (req, res) => {
    try {
        const { user_id, ebook_id } = req.body;

        if (!user_id || !ebook_id) {
            return res.status(400).json({ success: false, message: 'user_id and ebook_id are required' });
        }

        const userResult = await pool.query('SELECT username FROM users WHERE id = $1::uuid', [user_id]);
        if (userResult.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        const userName = userResult.rows[0].username;

        // Required time (admin) vs. time really read (database)
        const check = await pool.query(
            `SELECT COALESCE(NULLIF(e.estimated_reading_time, 0), 10) AS required_minutes,
                    COALESCE(urp.reading_seconds, 0) AS reading_seconds
             FROM ebooks e
             LEFT JOIN user_reading_progress urp
                    ON urp.ebook_id = e.id AND urp.user_id = $1::uuid
             WHERE e.id = $2::uuid`,
            [user_id, ebook_id]
        );
        if (check.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Ebook not found' });
        }

        const requiredSeconds = Number(check.rows[0].required_minutes) * 60;
        const readSeconds = Number(check.rows[0].reading_seconds);
        const TOLERANCE = 30; // the Reader autosaves every 15s, so the last save may lag a little
        if (readSeconds + TOLERANCE < requiredSeconds) {
            return res.status(400).json({
                success: false,
                message: 'You have not read long enough yet to claim this certificate.'
            });
        }

        const result = await pool.query(
            `INSERT INTO user_reading_progress
                 (user_id, ebook_id, is_completed, certificate_issued_at, reading_duration_minutes, reading_seconds, last_read_at)
             VALUES ($1::uuid, $2::uuid, TRUE, NOW(), FLOOR($3::int / 60.0)::int, $3::int, NOW())
             ON CONFLICT (user_id, ebook_id) DO UPDATE SET
                 is_completed = TRUE,
                 certificate_issued_at = COALESCE(user_reading_progress.certificate_issued_at, NOW()),
                 reading_duration_minutes = GREATEST(
                     COALESCE(user_reading_progress.reading_duration_minutes, 0),
                     FLOOR(COALESCE(user_reading_progress.reading_seconds, 0) / 60.0)::int
                 ),
                 last_read_at = NOW()
             RETURNING *`,
            [user_id, ebook_id, Math.floor(readSeconds)]
        );

        res.status(201).json({
            success: true,
            message: 'Congratulations! You earned your certificate!',
            certificate_data: { ...result.rows[0], username: userName }
        });
    } catch (err) {
        console.error('Claim certificate error:', err.message);
        res.status(500).json({ success: false, message: err.message });
    }
};

// ២. មុខងារទាញយក Certificates របស់អ្នកប្រើប្រាស់ម្នាក់ៗ
exports.getUserCertificates = async (req, res) => {
    try {
        const userId = req.params.userId;
        const query = `
            SELECT urp.*, e.title as ebook_title, urp.reading_duration_minutes 
            FROM user_reading_progress urp
            JOIN ebooks e ON urp.ebook_id = e.id
            WHERE urp.user_id = $1 AND urp.is_completed = TRUE
            ORDER BY urp.certificate_issued_at DESC;
        `;
        const result = await pool.query(query, [userId]);

        res.status(200).json({
            success: true,
            data: result.rows
        });
    } catch (err) {
        console.error("🔥 Backend Error Details:", err.message);
        res.status(500).json({ success: false, message: err.message });
    }
};

// ៣. Function Generate Certificate ជា PDF
exports.generateCertificate = (req, res) => {
    try {
        const { userName, ebookTitle, readingMinutes, readingSeconds, issuedDate, certificateId } = req.body;

        const doc = new PDFDocument({ layout: 'landscape', size: 'A4', margin: 0 });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=Certificate.pdf');

        doc.pipe(res);

        const totalSec = Number(readingSeconds) > 0 ? Math.floor(Number(readingSeconds)) : (Number(readingMinutes) || 0) * 60;
        const mm = Math.floor(totalSec / 60);
        const ss = totalSec % 60;
        const readingText = mm > 0 ? `${mm}m ${ss}s` : `${ss}s`;

        const width = doc.page.width;
        const centerX = width / 2;
        const gold = '#c5a059';
        const dark = '#172033';
        const paper = '#fffdf7';

        doc.rect(0, 0, width, doc.page.height).fill(paper);
        doc.rect(14, 14, width - 28, doc.page.height - 28).lineWidth(8).strokeColor(dark).stroke();
        doc.rect(24, 24, width - 48, doc.page.height - 48).lineWidth(2).strokeColor(gold).stroke();
        doc.rect(32, 32, width - 64, doc.page.height - 64).lineWidth(0.8).strokeColor('#ead9a6').stroke();

        const drawCorner = (x, y, directionX, directionY) => {
            doc.save();
            doc.strokeColor(gold).lineWidth(1.2);
            doc.moveTo(x, y + 42 * directionY).lineTo(x, y).lineTo(x + 54 * directionX, y).stroke();
            doc.moveTo(x + 8 * directionX, y + 30 * directionY)
                .lineTo(x + 8 * directionX, y + 8 * directionY)
                .lineTo(x + 38 * directionX, y + 8 * directionY).stroke();
            doc.circle(x + 8 * directionX, y + 8 * directionY, 2.2).fill(gold);
            doc.restore();
        };

        drawCorner(42, 42, 1, 1);
        drawCorner(width - 42, 42, -1, 1);
        drawCorner(42, doc.page.height - 42, 1, -1);
        drawCorner(width - 42, doc.page.height - 42, -1, -1);

        doc.save();
        doc.moveTo(width - 190, 26).lineTo(width - 42, 26).lineTo(width - 42, 82)
            .lineTo(width - 68, 66).lineTo(width - 96, 82).lineTo(width - 96, 46)
            .closePath().fill('#7a1f1f');
        doc.moveTo(width - 190, 26).lineTo(width - 96, 26).lineTo(width - 96, 44)
            .lineTo(width - 165, 44).closePath().fill('#e3c776');
        doc.restore();

        doc.circle(92, 175, 34).fill('#c5a059');
        doc.circle(92, 175, 26).fill(dark);
        doc.font('Helvetica-Bold').fontSize(9).fillColor('#fff2c9')
            .text('MERIT', 66, 171, { width: 52, align: 'center', lineBreak: false });
        doc.moveTo(76, 202).lineTo(68, 236).lineTo(88, 225).lineTo(96, 240).lineTo(101, 202)
            .closePath().fill('#7a1f1f');
        doc.moveTo(100, 202).lineTo(99, 236).lineTo(115, 223).lineTo(128, 232).lineTo(119, 199)
            .closePath().fill('#a52a2a');

        const drawCenteredText = (text, font, maxSize, minSize, y, color, maxWidth) => {
            const value = String(text || '');
            let size = maxSize;
            doc.font(font);
            while (size > minSize && doc.widthOfString(value, { fontSize: size }) > maxWidth) {
                size -= 1;
            }
            doc.fontSize(size).fillColor(color).text(value, centerX - maxWidth / 2, y, {
                width: maxWidth,
                align: 'center',
                lineBreak: false
            });
        };

        drawCenteredText('EBOOK LEARNING PLATFORM', 'Helvetica-Bold', 10, 8, 58, '#777777', 420);
        drawCenteredText('CERTIFICATE', 'Times-Bold', 32, 24, 86, '#a67c2e', 560);
        drawCenteredText('OF ACHIEVEMENT', 'Helvetica-Bold', 12, 10, 123, dark, 420);
        drawCenteredText('This certificate is proudly presented to', 'Times-Italic', 13, 11, 164, '#555555', 520);
        drawCenteredText(userName || 'Valued Student', 'Times-Bold', 26, 16, 189, dark, 570);

        doc.moveTo(188, 226).lineTo(width - 188, 226).lineWidth(1.4).strokeColor(gold).stroke();

        drawCenteredText('for successfully completing', 'Times-Italic', 12, 10, 245, '#555555', 500);
        drawCenteredText(ebookTitle || 'Ebook Title', 'Times-Bold', 20, 13, 268, dark, 590);
        drawCenteredText('in the Ebook Learning Platform', 'Helvetica', 10, 9, 299, '#64748b', 500);

        const dateValue = issuedDate ? new Date(issuedDate) : new Date();
        const date = Number.isNaN(dateValue.getTime()) ? new Date() : dateValue;
        const dateText = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
        const idText = certificateId ? `EBL-${String(certificateId).slice(0, 8).toUpperCase()}` : 'EBL-CERTIFIED';

        doc.font('Times-Italic').fontSize(10).fillColor('#555555')
            .text(dateText, 86, 438, { width: 190, align: 'center', lineBreak: false });
        doc.moveTo(104, 456).lineTo(258, 456).lineWidth(1).strokeColor(gold).stroke();
        doc.font('Helvetica').fontSize(8).fillColor('#777777')
            .text('DATE ISSUED', 104, 462, { width: 154, align: 'center', characterSpacing: 1 });

        doc.font('Times-Italic').fontSize(16).fillColor('#7a1f1f')
            .text('The Grand Library', centerX - 90, 430, { width: 180, align: 'center', lineBreak: false });
        doc.moveTo(centerX - 82, 456).lineTo(centerX + 82, 456).lineWidth(1).strokeColor(gold).stroke();
        doc.font('Helvetica').fontSize(8).fillColor('#777777')
            .text('AUTHORIZED SIGNATURE', centerX - 82, 462, { width: 164, align: 'center', characterSpacing: 1 });

        doc.font('Times-Italic').fontSize(10).fillColor('#555555')
            .text(`Reading Time: ${readingText}`, width - 276, 438, { width: 190, align: 'center', lineBreak: false });
        doc.moveTo(width - 258, 456).lineTo(width - 104, 456).lineWidth(1).strokeColor(gold).stroke();
        doc.font('Helvetica').fontSize(8).fillColor('#777777')
            .text(idText, width - 258, 462, { width: 154, align: 'center', characterSpacing: 0.6 });

        doc.end();

    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};