import { useState, useRef } from "react";
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  linkWithCredential,
  signOut,
  updatePassword,
  type User,
} from "firebase/auth";
import { updateDoc } from "firebase/firestore";
import { auth } from "./firebase";
import { profile, type Profile, type Room } from "./useChat";
import { uploadImage } from "./groupImage";

import { eraseAccount, successor } from "./account";
import {
  Camera,
  ChevronRight,
  LockKeyhole,
  LogOut,
  Trash2,
} from "lucide-react";

export function Avatar({ id, value }: { id: string; value?: Profile }) {
  const image = value?.imageVersion
    ? "https://res.cloudinary.com/umlyhpmh/image/upload/v" +
      value.imageVersion +
      "/snehachat/profiles/" +
      encodeURIComponent(id) +
      ".jpg"
    : undefined;
  const [failedImage, setFailedImage] = useState<string>();
  const showImage = image && failedImage !== image;
  return (
    <span className="avatar initials">
      {showImage ? (
        <img
          alt=""
          src={image}
          onError={() => setFailedImage(image)}
        />
      ) : (
        (value?.name || "User").slice(0, 2).toUpperCase()
      )}
    </span>
  );
}
type Props = {
  user: User;
  value: Profile;
  rooms: Room[];
  label: (id: string) => string;
};
type Page = "profile" | "password" | "review" | "verify" | "confirm";
export function UserSettings({ user, value, rooms, label }: Props) {
  const [page, show] = useState<Page>("profile");
  const [name, rename] = useState(value.name);
  const [bio, describe] = useState(value.bio || "");
  const [busy, wait] = useState(false);
  const [notice, report] = useState("");
  const [phrase, type] = useState("");
  const [reviewed, review] = useState<Room[]>([]);
  const file = useRef<HTMLInputElement>(null);
  const password = user.providerData.some((p) => p.providerId === "password");
  const ref = profile(user.uid);
  function go(next: Page) {
    report("");
    type("");
    show(next);
  }
  async function run(action: () => Promise<void>) {
    if (busy) return;
    wait(true);
    report("");
    try {
      await action();
    } catch (e) {
      const code = (e as { code?: string }).code;
      const errors: Record<string, string> = {
        "auth/invalid-credential": "Incorrect password. Try again.",
        "auth/wrong-password": "Incorrect password. Try again.",
        "auth/user-mismatch": "Choose the Google account you signed in with.",
        "auth/popup-closed-by-user": "Verification cancelled.",
        "auth/weak-password": "Choose a stronger password.",
        "auth/requires-recent-login": "Please verify your identity again.",
        "auth/too-many-requests": "Too many attempts. Try again later.",
      };
      report(
        code
          ? errors[code] || "Could not complete the request (" + code + ")."
          : e instanceof Error
            ? e.message
            : "Please try again.",
      );
    } finally {
      wait(false);
    }
  }
  async function verify(data: FormData) {
    if (password)
      await reauthenticateWithCredential(
        user,
        EmailAuthProvider.credential(user.email!, String(data.get("current"))),
      );
    else await reauthenticateWithPopup(user, new GoogleAuthProvider());
    await user.getIdToken(true);
  }
  const credentials = password ? (
    <label>
      Current password
      <input
        type="password"
        name="current"
        autoComplete="current-password"
        required
      />
    </label>
  ) : (
    <p>Verify with your Google account to continue.</p>
  );
  const owned = reviewed.filter(
    (r) => r.kind === "group" && r.owner === user.uid,
  );
  return (
    <div className="account">
      {page !== "profile" && (
        <button disabled={busy} onClick={() => go("profile")}>
          ← Back to settings
        </button>
      )}
      {page === "profile" && (
        <>
          {!value.deleted ? (
            <>
              <div className="profileTop">
                <Avatar id={user.uid} value={value} />
                <div>
                  <input
                    ref={file}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    hidden
                    onChange={(e) => {
                      const photo = e.target.files?.[0];
                      e.target.value = "";
                      if (photo)
                        void run(async () => {
                          const imageVersion = await uploadImage(null, photo);
                          await updateDoc(ref, { imageVersion });
                          report("Profile photo updated.");
                        });
                    }}
                  />
                  <button disabled={busy} onClick={() => file.current?.click()}>
                    <Camera />
                    Change photo
                  </button>
                  <small>JPG, PNG or WebP · up to 5 MB</small>
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void run(async () => {
                    await updateDoc(ref, {
                      name: name.trim(),
                      bio: bio.trim(),
                    });
                    report("Profile saved.");
                  });
                }}
              >
                <label>
                  Display name
                  <input
                    required
                    maxLength={60}
                    value={name}
                    onChange={(e) => rename(e.target.value)}
                  />
                </label>
                <label>
                  Bio
                  <textarea
                    placeholder="A little about you"
                    maxLength={240}
                    rows={3}
                    value={bio}
                    onChange={(e) => describe(e.target.value)}
                  />
                </label>
                <small>{bio.length}/240 · Visible on your profile</small>
                <button className="primary" disabled={busy || !name.trim()}>
                  Save profile
                </button>
              </form>
            </>
          ) : (
            <p>Profile removed. Finish deleting your login below.</p>
          )}
          {notice && <p role="status">{notice}</p>}
          <h4>Account</h4>
          <small>{user.email}</small>
          {!value.deleted && (
            <button
              className="row"
              disabled={busy}
              onClick={() => go("password")}
            >
              <LockKeyhole />
              {password ? "Change password" : "Set password"}
              <ChevronRight />
            </button>
          )}
          <button
            className="row"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await signOut(auth);
              })
            }
          >
            <LogOut />
            Log out
          </button>
          <button
            className="row risk"
            disabled={busy}
            onClick={() => {
              review(rooms);
              go("review");
            }}
          >
            <Trash2 />
            Delete account
          </button>
        </>
      )}
      {page === "password" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const next = String(data.get("next"));
            if (next !== data.get("repeat"))
              return report("Passwords do not match.");
            if (next === data.get("current"))
              return report("Choose a different password.");
            void run(async () => {
              await verify(data);
              if (password) await updatePassword(user, next);
              else
                await linkWithCredential(
                  user,
                  EmailAuthProvider.credential(user.email!, next),
                );
              go("profile");
              report("Password saved.");
            });
          }}
        >
          <h2>{password ? "Change password" : "Set password"}</h2>
          {credentials}
          <label>
            New password
            <input
              type="password"
              name="next"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="At least 8 characters"
            />
          </label>
          <label>
            Confirm new password
            <input
              type="password"
              name="repeat"
              required
              autoComplete="new-password"
            />
          </label>
          <button disabled={busy} className="primary">
            {password ? "Save password" : "Verify with Google and save"}
          </button>
        </form>
      )}
      {page === "review" && (
        <>
          <h2>1 of 3 · Review deletion</h2>
          <p>
            This permanently removes your login, profile photo, name and bio.
            You’ll leave all groups and pending requests will be cancelled.
          </p>
          <p>
            Messages and reactions stay in chat history under your account ID.
            Your name becomes “Deleted user”. Direct chats close.
          </p>
          {owned.map((r) => (
            <p key={r.id}>
              <b>{r.name}</b> —{" "}
              {successor(r)
                ? "Ownership passes to " + label(successor(r))
                : "Archived with no members"}
            </p>
          ))}
          <button className="primary" onClick={() => go("verify")}>
            Continue to verification
          </button>
        </>
      )}
      {page === "verify" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            void run(async () => {
              await verify(data);
              go("confirm");
            });
          }}
        >
          <h2>2 of 3 · Verify your identity</h2>
          <p>{user.email}</p>
          {credentials}
          <button className="primary" disabled={busy}>
            {password ? "Verify password" : "Verify with Google"}
          </button>
        </form>
      )}
      {page === "confirm" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (phrase === "DELETE")
              void run(() =>
                eraseAccount(user, reviewed, !!value.imageVersion),
              );
          }}
        >
          <h2>3 of 3 · Final confirmation</h2>
          <p>Deleting {user.email} cannot be undone.</p>
          <label>
            Type DELETE to confirm
            <input
              autoComplete="off"
              value={phrase}
              onChange={(e) => type(e.target.value)}
            />
          </label>
          <label>
            <input type="checkbox" required /> I understand this is permanent.
          </label>
          <button
            className="primary destroy"
            disabled={busy || phrase !== "DELETE"}
          >
            Permanently delete account
          </button>
          <button type="button" disabled={busy} onClick={() => go("profile")}>
            Cancel
          </button>
        </form>
      )}
      {busy && <p role="status">Working…</p>}
      {page !== "profile" && notice && <p role="status">{notice}</p>}
    </div>
  );
}
