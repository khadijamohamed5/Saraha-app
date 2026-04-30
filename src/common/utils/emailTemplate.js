export const generateOTPTemplate = (otp, type = "Verification") => {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>${type}</title>
    </head>

    <body style="margin:0; padding:0; background-color:#f6f9fc; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">

        <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
                <td align="center" style="padding:30px 10px;">

                    <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 8px 25px rgba(0,0,0,0.08);">

                        <!-- Header -->
                        <tr>
                            <td style="background:linear-gradient(135deg, #4CAF50, #43A047); padding:25px; text-align:center; color:white;">
                                <h1 style="margin:0; font-size:22px;">Saraha App</h1>
                                <p style="margin:5px 0 0; font-size:13px; opacity:0.9;">
                                    Secure Messaging Platform
                                </p>
                            </td>
                        </tr>

                        <!-- Body -->
                        <tr>
                            <td style="padding:35px 30px; text-align:center;">

                                <h2 style="margin:0 0 10px; color:#333;">
                                    ${type}
                                </h2>

                                <p style="color:#666; font-size:14px; margin-bottom:25px;">
                                    Enter the verification code below to continue:
                                </p>

                                <!-- OTP Box -->
                                <div style="
                                    display:inline-block;
                                    padding:15px 25px;
                                    font-size:28px;
                                    letter-spacing:6px;
                                    font-weight:bold;
                                    background:#f1f8f4;
                                    color:#2e7d32;
                                    border-radius:8px;
                                    border:1px dashed #4CAF50;
                                ">
                                    ${otp}
                                </div>

                                <p style="color:#999; font-size:12px; margin-top:20px;">
                                    This code expires in 4 minutes.
                                </p>

                                <hr style="margin:30px 0; border:none; border-top:1px solid #eee;" />

                                <p style="font-size:12px; color:#888; line-height:1.6;">
                                    If you didn’t request this, please ignore this email or contact support if you have concerns.
                                </p>

                            </td>
                        </tr>

                        <!-- Footer -->
                        <tr>
                            <td style="background:#fafafa; padding:15px; text-align:center; font-size:11px; color:#aaa;">
                                © ${new Date().getFullYear()} Saraha App. All rights reserved.
                            </td>
                        </tr>

                    </table>

                </td>
            </tr>
        </table>

    </body>
    </html>
    `;
};