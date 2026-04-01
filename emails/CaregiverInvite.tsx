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
  Link as EmailLink
} from "@react-email/components";
import * as React from "react";

interface CaregiverInviteEmailProps {
  token: string;
  guardianName: string;
  recipientName: string;
  location?: string;
  startDate?: string;
}

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const CaregiverInviteEmail = ({
  token,
  guardianName,
  recipientName,
  location,
  startDate,
}: CaregiverInviteEmailProps) => {
  const previewText = `${guardianName} has invited you to join ${recipientName}'s care team on Vytier`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={logo}>Vytier Caregiver</Heading>
          </Section>
          <Section style={content}>
            <Heading style={h1}>Care Invitation,</Heading>
            <Text style={text}>
              <strong>{guardianName}</strong> has invited you to join the care team for <strong>{recipientName}</strong>.
            </Text>
            
            {(location || startDate) && (
              <Section style={detailsArea}>
                {location && (
                  <Text style={detailText}>
                    📍 <strong>Location:</strong> {location}
                  </Text>
                )}
                {startDate && (
                  <Text style={detailText}>
                    📅 <strong>Start Date:</strong> {startDate}
                  </Text>
                )}
              </Section>
            )}

            <Section style={btnContainer}>
              <Button style={button} href={`${APP_URL}/invite/${token}`}>
                View Invitation
              </Button>
            </Section>
            
            <Text style={text}>
              Alternatively, you can take quick action by clicking below:
            </Text>
            
            <Section style={quickActionContainer}>
              <EmailLink 
                style={acceptLink} 
                href={`${APP_URL}/api/invitations/quick-accept?token=${token}`}
              >
                Accept Care Invitation
              </EmailLink>
              <Text style={spacer}>·</Text>
              <EmailLink 
                style={declineLink} 
                href={`${APP_URL}/api/invitations/quick-decline?token=${token}`}
              >
                Decline
              </EmailLink>
            </Section>

            <Text style={footerText}>
              This invitation expires in 7 days. Your professionalism is valued on Vytier.
            </Text>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>
            Vytier — Connecting professional caregivers with those who need it most.
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default CaregiverInviteEmail;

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
  backgroundColor: "#10B981", // Caregiver Emerald Green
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

const detailsArea = {
  backgroundColor: "#ecfdf5",
  borderRadius: "8px",
  padding: "16px 24px",
  margin: "24px 0",
  border: "1px solid #10B981",
};

const detailText = {
  color: "#065f46",
  fontSize: "14px",
  margin: "4px 0",
};

const btnContainer = {
  textAlign: "center" as const,
  margin: "32px 0",
};

const button = {
  backgroundColor: "#10B981",
  borderRadius: "10px",
  color: "#fff",
  fontSize: "16px",
  fontWeight: "bold",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "14px 28px",
  boxShadow: "0 4px 12px rgba(16, 185, 129, 0.2)",
};

const quickActionContainer = {
  textAlign: "center" as const,
  margin: "24px 0",
};

const acceptLink = {
  color: "#10B981",
  fontSize: "14px",
  fontWeight: "bold",
  textDecoration: "none",
};

const declineLink = {
  color: "#ef4444",
  fontSize: "14px",
  fontWeight: "bold",
  textDecoration: "none",
};

const spacer = {
  display: "inline",
  margin: "0 10px",
  color: "#94a3b8",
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
