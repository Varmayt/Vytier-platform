import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-dark">Vytier</h1>
          <p className="text-slate-600 mt-1">Healthcare Coordination Platform</p>
        </div>
        <SignIn
          appearance={{
            elements: {
              formButtonPrimary: "bg-primary hover:bg-primary/90",
              card: "shadow-lg rounded-2xl border border-slate-200",
            },
          }}
        />
      </div>
    </div>
  );
}
