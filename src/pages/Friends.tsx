import type { ReactNode } from "react";
import { Copy, QrCode } from "lucide-react";
import { Avatar } from "../UserSettings";
import { Skeleton } from "../Loading";
import type { Profile, Room } from "../useChat";

type Props = {
    me: string;
    showUnavailable: boolean;
    roomState: "loading" | "ready" | "error";
    profiles: Record<string, Profile>;
    requests: Room[];
    direct: Room[];
    other: (room: Room) => string;
    title: (room: Room) => string;
    renderRoom: (room: Room) => ReactNode;
    onCopyId: () => void;
    onShowQr: () => void;
    onAccept: (room: Room) => void;
    onRemoveRequest: (room: Room) => void;
};

export default function FriendsPage({
    me,
    showUnavailable,
    roomState,
    profiles,
    requests,
    direct,
    other,
    title,
    renderRoom,
    onCopyId,
    onShowQr,
    onAccept,
    onRemoveRequest,
}: Props) {
    return (
        <section>
            {showUnavailable && <p>This conversation is unavailable.</p>}
            <h4>Your SnehaChat ID</h4>
            <p className="uid">{me}</p>
            <div className="idActions">
                <button onClick={onCopyId}>
                    <Copy size={17} /> Copy ID
                </button>
                <button aria-haspopup="dialog" onClick={onShowQr}>
                    <QrCode size={18} /> Show QR code
                </button>
            </div>
            {requests.length > 0 && <h4>Friend requests</h4>}
            {requests.map((request) => (
                <div className="request" key={request.id}>
                    <Avatar id={other(request)} value={profiles[other(request)]} />
                    {title(request)}
                    {request.owner !== me && (
                        <button className="primary" onClick={() => onAccept(request)}>
                            Accept
                        </button>
                    )}
                    <button onClick={() => onRemoveRequest(request)}>
                        {request.owner === me ? "Cancel request" : "Decline"}
                    </button>
                </div>
            ))}
            <h4>All friends</h4>
            {roomState === "loading" ? (
                <Skeleton label="Loading friends" rows={4} />
            ) : (
                direct.map(renderRoom)
            )}
            {roomState === "error" && (
                <p role="alert">
                    Could not load conversations. Reload to try again.
                </p>
            )}
            {roomState === "ready" && !direct.length && (
                <p>Share your ID or choose Add Friend to start chatting.</p>
            )}
        </section>
    );
}
