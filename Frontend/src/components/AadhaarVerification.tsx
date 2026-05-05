import { useState } from "react";
import { Fingerprint, CheckCircle2, ShieldCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type VerificationState = "idle" | "scanning" | "verified" | "failed";

interface AadhaarVerificationProps {
  aadhaarNumber: string;
  beneficiaryName: string;
  onVerified: () => void;
  onCancel: () => void;
  open: boolean;
}

const AadhaarVerification = ({ aadhaarNumber, beneficiaryName, onVerified, onCancel, open }: AadhaarVerificationProps) => {
  const [state, setState] = useState<VerificationState>("idle");

  const startScan = () => {
    setState("scanning");
    // Simulate biometric scan (2.5 seconds)
    setTimeout(() => {
      // 90% success rate simulation
      if (Math.random() > 0.1) {
        setState("verified");
        setTimeout(() => onVerified(), 1200);
      } else {
        setState("failed");
      }
    }, 2500);
  };

  const reset = () => setState("idle");

  return (
    <Dialog open={open} onOpenChange={() => { reset(); onCancel(); }}>
      <DialogContent className="max-w-sm text-center">
        <DialogHeader>
          <DialogTitle className="font-display text-center">Aadhaar Biometric Verification</DialogTitle>
        </DialogHeader>

        <div className="py-6 space-y-6">
          {/* Fingerprint Scanner */}
          <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
            {/* Outer ring */}
            <div className={`absolute inset-0 rounded-full border-4 transition-colors duration-500 ${
              state === "verified" ? "border-success" :
              state === "failed" ? "border-destructive" :
              state === "scanning" ? "border-accent animate-pulse" :
              "border-border"
            }`} />

            {/* Inner background */}
            <div className={`absolute inset-2 rounded-full transition-all duration-500 ${
              state === "verified" ? "bg-success/10" :
              state === "failed" ? "bg-destructive/10" :
              state === "scanning" ? "bg-accent/5" :
              "bg-muted/50"
            }`} />

            {/* Scan line */}
            {state === "scanning" && (
              <div className="absolute inset-2 rounded-full overflow-hidden">
                <div className="w-full h-1 gradient-accent scan-line rounded-full" />
              </div>
            )}

            {/* Icon */}
            {state === "idle" && <Fingerprint className="w-14 h-14 text-muted-foreground relative z-10" />}
            {state === "scanning" && <Loader2 className="w-14 h-14 text-accent relative z-10 animate-spin" />}
            {state === "verified" && <CheckCircle2 className="w-14 h-14 text-success relative z-10 animate-scale-in" />}
            {state === "failed" && <ShieldCheck className="w-14 h-14 text-destructive relative z-10 animate-scale-in" />}
          </div>

          {/* Info */}
          <div className="space-y-1">
            <p className="font-semibold text-foreground">{beneficiaryName}</p>
            <p className="text-sm text-muted-foreground font-mono">Aadhaar: {aadhaarNumber}</p>
          </div>

          {/* Status text */}
          <div className={`text-sm font-medium px-4 py-2 rounded-lg ${
            state === "verified" ? "bg-success/10 text-success" :
            state === "failed" ? "bg-destructive/10 text-destructive" :
            state === "scanning" ? "bg-accent/10 text-accent" :
            "text-muted-foreground"
          }`}>
            {state === "idle" && "Place finger on biometric scanner to verify identity"}
            {state === "scanning" && "Scanning fingerprint... Please hold still"}
            {state === "verified" && "✓ Identity verified successfully!"}
            {state === "failed" && "✗ Verification failed. Please try again."}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-center">
            {(state === "idle" || state === "failed") && (
              <Button className="gradient-accent text-accent-foreground hover:opacity-90 px-8" onClick={startScan}>
                <Fingerprint className="w-4 h-4 mr-2" />
                {state === "failed" ? "Retry Scan" : "Start Scan"}
              </Button>
            )}
            {state !== "scanning" && state !== "verified" && (
              <Button variant="outline" onClick={() => { reset(); onCancel(); }}>Cancel</Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AadhaarVerification;
