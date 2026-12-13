import { useState } from "react";
import { AlertTriangle, MailPlus, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSendQaInvitation } from "../hooks/useSendQaInvitation";
import { problemTitleOf } from "../services/qaInvitationService";

export function InviteQaDialog() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const sendMutation = useSendQaInvitation();
  const isSending = sendMutation.isPending;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isSending) return;
    setOpen(nextOpen);
    if (!nextOpen) {
      setEmail("");
      setError(null);
    }
  };

  const onSend = async () => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setError("Enter an email address to invite.");
      return;
    }
    try {
      await sendMutation.mutateAsync(normalized);
      toast.success(`Invitation sent to ${normalized}`);
      setOpen(false);
      setEmail("");
      setError(null);
    } catch (err) {
      // Stay open and show the ProblemDetails title inline (e.g. 409 guardrails).
      setError(problemTitleOf(err, "Could not send the invitation."));
    }
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} className="shrink-0">
        <MailPlus className="size-4" /> Invite QA member
      </Button>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              void onSend();
            }}>
            <DialogHeader>
              <DialogTitle>Invite a QA member</DialogTitle>
              <DialogDescription>
                We’ll email this address a sign-in link. When they accept, their role is replaced
                with QA. The link expires in 7 days and works once.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <label htmlFor="invite-qa-email" className="text-sm font-medium">
                Email address
              </label>
              <Input
                id="invite-qa-email"
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="name@dmc.edu.ph"
                autoFocus
                disabled={isSending}
              />
              {error && (
                <p className="flex items-center gap-2 text-sm text-destructive" role="alert">
                  <AlertTriangle className="size-4 shrink-0" /> {error}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isSending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSending}>
                <Send className="size-4" /> {isSending ? "Sending…" : "Send invitation"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
