import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface RecipientInviteEmailProps {
  token: string;
  guardianName: string;
  recipientName: string;
}

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const RecipientInviteEmail = ({
  token,
  guardianName,
  recipientName,
}: RecipientInviteEmailProps) => {
  const previewText = `Join Vytier to manage your care with ${guardianName}`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={logo}>Vytier</Heading>
          </Section>
          <Section style={content}>
            <Heading style={h1}>Hello {recipientName},</Heading>
            <Text style={text}>
              <strong>{guardianName}</strong> has invited you to join Vytier, a healthcare coordination platform designed to simplify your care journey.
            </Text>
            <Text style={text}>
              By joining Vytier, you can stay connected with your care team, track your appointments, and easily access your care plans.
            </Text>
            <Section style={btnContainer}>
              <Button style={button} href={`${APP_URL}/invite/${token}`}>
                Accept Invitation
              </Button>
            </Section>
            <Text style={footerText}>
              This invitation expires in 7 days. If you weren't expecting this invitation, you can ignore this email.
            </Text>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>
            Vytier — Connecting guardians, caregivers, and care recipients.
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default RecipientInviteEmail;

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "20px 0 48px",
  marginBottom: "64px",
  borderRadius: "12px",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
};

const header = {
  padding: "32px 48px",
  textAlign: "center" as const,
  backgroundColor: "#1B4FD8",
  borderRadius: "12px 12px 0 0",
};

const logo = {
  margin: "0",
  color: "#ffffff",
  fontSize: "24px",
  fontWeight: "bold",
  letterSpacing: "-0.5px",
};

const content = {
  padding: "48px 48px 0",
};

const h1 = {
  color: "#1e293b",
  fontSize: "24px",
  fontWeight: "bold",
  margin: "0 0 20px",
};

const text = {
  color: "#475569",
  fontSize: "16px",
  lineHeight: "26px",
  margin: "16px 0",
};

const btnContainer = {
  textAlign: "center" as const,
  margin: "32px 0",
};

const button = {
  backgroundColor: "#1B4FD8",
  borderRadius: "8px",
  color: "#fff",
  fontSize: "16px",
  fontWeight: "bold",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "12px 24px",
};

const footerText = {
  color: "#94a3b8",
  fontSize: "14px",
  lineHeight: "20px",
  margin: "24px 0",
  fontStyle: "italic",
};

const hr = {
  borderColor: "#e2e8f0",
  margin: "32px 0",
};

const footer = {
  color: "#94a3b8",
  fontSize: "12px",
  textAlign: "center" as const,
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
};
