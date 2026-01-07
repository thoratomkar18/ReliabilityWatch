import nodemailer from "nodemailer";

// Create a transporter using Ethereal (fake SMTP) for development
// In production, use environment variables for real SMTP details
const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
        user: 'ethereal.user@ethereal.email', // Will be generated if not provided, but for stability we rely on auto-generation logic or env
        pass: 'ethereal.pass'
    }
});

// Auto-generate test account if env vars are missing (Dev only)
if (!process.env.SMTP_HOST) {
    nodemailer.createTestAccount((err, account) => {
        if (err) {
            console.error('Failed to create Ethereal account', err);
            return;
        }
        transporter.options.auth.user = account.user;
        transporter.options.auth.pass = account.pass;
        console.log('Ethereal Email Configured:', account.user);
    });
}

export const sendAlertEmail = async (to, alert) => {
    try {
        const info = await transporter.sendMail({
            from: '"WatchTower Monitor" <alerts@watchtower.dev>',
            to,
            subject: `🚨 Alert: ${alert.type} - ${alert.message}`,
            html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; max-width: 600px;">
            <h2 style="color: #ef4444;">WatchTower Alert</h2>
            <p><strong>Service:</strong> ${alert.serviceId}</p>
            <p><strong>Type:</strong> ${alert.type}</p>
            <p><strong>Severity:</strong> ${alert.severity}</p>
            <p style="background: #fee2e2; padding: 10px; border-radius: 5px;">${alert.message}</p>
            <p><small>Time: ${new Date().toLocaleString()}</small></p>
            <a href="http://localhost:5173" style="display: inline-block; margin-top: 10px; color: #3b82f6;">Open Dashboard</a>
        </div>
      `,
        });

        console.log("Message sent: %s", info.messageId);
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
        return info;
    } catch (error) {
        console.error("Error sending email:", error);
        return null;
    }
};
