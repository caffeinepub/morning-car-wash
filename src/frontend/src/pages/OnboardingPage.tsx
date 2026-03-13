import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Droplets, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveProfile } from "../hooks/useQueries";

export default function OnboardingPage() {
  const [name, setName] = useState("");
  const [role, setRole] = useState<"user" | "worker">("user");
  const { mutate: saveProfile, isPending } = useSaveProfile();
  const { clear } = useInternetIdentity();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    saveProfile(
      { name: name.trim(), role },
      {
        onSuccess: () => toast.success("Welcome to MorningWash!"),
        onError: () => toast.error("Failed to save profile. Please try again."),
      },
    );
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="bg-card rounded-3xl shadow-card border border-border p-8 md:p-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-xl">MorningWash</span>
          </div>

          <h1 className="font-display text-3xl font-bold mb-2">
            Welcome aboard!
          </h1>
          <p className="text-muted-foreground mb-8">
            Let&apos;s set up your profile to get started.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Your full name</Label>
              <Input
                id="name"
                data-ocid="onboarding.name_input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sarah Johnson"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="role">I am a…</Label>
              <Select
                value={role}
                onValueChange={(v) => setRole(v as "user" | "worker")}
              >
                <SelectTrigger data-ocid="onboarding.role_select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">
                    Customer — I want my car washed
                  </SelectItem>
                  <SelectItem value="worker">Worker — I wash cars</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              data-ocid="onboarding.submit_button"
              type="submit"
              disabled={isPending}
              className="w-full mt-2 h-11 font-semibold"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isPending ? "Saving…" : "Continue"}
            </Button>
          </form>

          <button
            type="button"
            onClick={clear}
            className="mt-4 w-full text-sm text-muted-foreground hover:text-foreground transition-colors text-center"
          >
            Sign out and use a different account
          </button>
        </div>
      </motion.div>
    </div>
  );
}
