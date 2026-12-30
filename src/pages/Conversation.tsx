import { Fragment, type Dispatch, type ReactNode, type Ref, type SetStateAction } from "react";
import { Popover } from "@base-ui/react/popover";
import { Pin, SmilePlus, Trash2, X } from "lucide-react";
import { Composer, MessageText } from "../Composer";
import { EmojiPicker, type PickerTarget } from "../EmojiPicker";
import { Skeleton } from "../Loading";
import { Avatar } from "../UserSettings";
import type { Message, Profile, Room } from "../useChat";

type PopoverHandle = ReturnType<typeof Popover.createHandle<string>>;

type Props = {
    current: Room;
    room: string;
    me: string;
    name: string;
    localAnonName: string;
    isGlobal: boolean;
    group: number;
    panel: boolean;
    profiles: Record<string, Profile>;
    messages: Message[];
    messageState: "loading" | "ready" | "error";
    feed: Ref<HTMLDivElement | null>;
    onFeedScroll: () => void;
    divider?: string;
    reactionMessage?: Message;
    profileCard: PopoverHandle;
    senderProfile: (id: string) => ReactNode;
    counts: (message: Message) => [string, number][];
    react: (id: string, emoji: string) => void;
    toggleReactions: (event: React.MouseEvent<HTMLButtonElement>, id: string) => void;
    openReactions: (id: string) => void;
    canPin: boolean;
    onPin: (message: Message) => void;
    onDelete: (message: Message) => void;
    unreadCount: number;
    onJumpToLatest: () => void;
    picker: PickerTarget | null;
    anonymousGlobal: boolean;
    setAnonymousGlobal: Dispatch<SetStateAction<boolean>>;
    typingUsers: string[];
    onTyping: (typing: boolean) => void;
    onSend: (content: { text: string; gif?: Message["gif"]; sticker?: Message["sticker"] }) => void;
    title: (room: Room) => string;
    label: (id: string) => string;
    member: (id: string) => ReactNode;
    dm: string;
    mutualGroups: Room[];
    renderRoom: (room: Room) => ReactNode;
    onTogglePanel: () => void;
};

const colors = ["#ff91b3", "#8bbcff", "#c2a1ff", "#63dabe", "#ffbe82", "#ff80a4"];

export default function ConversationPage({
    current,
    room,
    me,
    name,
    localAnonName,
    isGlobal,
    group,
    panel,
    profiles,
    messages,
    messageState,
    feed,
    onFeedScroll,
    divider,
    reactionMessage,
    profileCard,
    senderProfile,
    counts,
    react,
    toggleReactions,
    openReactions,
    canPin,
    onPin,
    onDelete,
    unreadCount,
    onJumpToLatest,
    picker,
    anonymousGlobal,
    setAnonymousGlobal,
    typingUsers,
    onTyping,
    onSend,
    title,
    label,
    member,
    dm,
    mutualGroups,
    renderRoom,
    onTogglePanel,
}: Props) {
    return (
        <div className="body">
            <div className="chat">
                <div className="feed" ref={feed} onScroll={onFeedScroll}>
                    {messageState === "loading" && (
                        <Skeleton label="Loading messages" rows={5} messages />
                    )}
                    {messageState === "error" && (
                        <p role="alert">
                            Could not load messages. Reopen this chat to retry.
                        </p>
                    )}
                    {messageState === "ready" && !messages.length && (
                        <div className="date">Start the conversation</div>
                    )}
                    {messages.map((message) => (
                        <Fragment key={message.id}>
                            {divider === message.id && (
                                <div className="date newMessages">New messages</div>
                            )}
                            <div className="msg" tabIndex={0}>
                                <Avatar
                                    id={message.sender}
                                    value={
                                        isGlobal && message.anonymous
                                            ? {
                                                  name:
                                                      message.guestName ||
                                                      (message.sender === "anon-" + me
                                                          ? localAnonName
                                                          : "Anonymous"),
                                              }
                                            : profiles[message.sender]
                                    }
                                />
                                <div>
                                    {isGlobal && message.anonymous ? (
                                        <span className="senderName">
                                            {message.guestName ||
                                                (message.sender === "anon-" + me
                                                    ? localAnonName
                                                    : "Anonymous")}
                                        </span>
                                    ) : (
                                        <Popover.Trigger
                                            handle={profileCard}
                                            payload={message.sender}
                                            className="senderName"
                                            style={{
                                                color:
                                                    colors[
                                                        message.sender.charCodeAt(0) % colors.length
                                                    ],
                                            }}
                                        >
                                            {label(message.sender)}
                                        </Popover.Trigger>
                                    )}
                                    <time>
                                        {message.sent?.toDate().toLocaleString() || "Sending…"}
                                    </time>
                                    <MessageText text={message.text} gif={message.gif} sticker={message.sticker} />
                                    <div className="reactions">
                                        {counts(message).map(
                                            ([emoji, count]) =>
                                                count > 0 && (
                                                    <button
                                                        key={emoji}
                                                        className={
                                                            message.reactions[me]?.includes(emoji)
                                                                ? "mine"
                                                                : ""
                                                        }
                                                        onClick={() => react(message.id, emoji)}
                                                    >
                                                        {emoji} {count}
                                                    </button>
                                                ),
                                        )}
                                        {Object.values(message.reactions).some(
                                            (list) => list.length,
                                        ) && (
                                            <>
                                                <button
                                                    title="React"
                                                    onClick={(event) =>
                                                        toggleReactions(event, message.id)
                                                    }
                                                >
                                                    <SmilePlus size={16} />
                                                </button>
                                                <button
                                                    aria-haspopup="dialog"
                                                    onClick={() => openReactions(message.id)}
                                                >
                                                    View reactions
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="actions">
                                    {[
                                        ["❤️", "Heart"],
                                        ["🙌", "Respect"],
                                        ["😂", "Laugh"],
                                    ].map(([emoji, title]) => (
                                        <button
                                            key={emoji}
                                            className="quickReaction"
                                            title={title}
                                            aria-label={title}
                                            aria-pressed={
                                                message.reactions[me]?.includes(emoji) ?? false
                                            }
                                            onClick={() => react(message.id, emoji)}
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                    <button
                                        title="React"
                                        onClick={(event) => toggleReactions(event, message.id)}
                                    >
                                        <SmilePlus />
                                    </button>
                                    {canPin && (
                                        <button
                                            title={message.pin ? "Unpin" : "Pin"}
                                            className={message.pin ? "pink" : ""}
                                            onClick={() => onPin(message)}
                                        >
                                            <Pin />
                                        </button>
                                    )}
                                    {message.sender === me && (
                                        <button
                                            title="Delete message"
                                            aria-label="Delete message"
                                            className="pink"
                                            onClick={() => onDelete(message)}
                                        >
                                            <Trash2 />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </Fragment>
                    ))}
                </div>
                <Popover.Root<string> key={room} handle={profileCard}>
                    {({ payload }) => (payload ? senderProfile(payload) : null)}
                </Popover.Root>
                {unreadCount > 0 && (
                    <button className="jumpLatest" onClick={onJumpToLatest}>
                        Jump to latest &darr;
                    </button>
                )}
                {current.closed ? (
                    <p className="closedChat">
                        This account has been deleted. Chat history is read-only.
                    </p>
                ) : (
                    <div className="composerAnchor">
                        {typingUsers.length > 0 && (
                            <p className="typingIndicator" aria-live="polite">
                                {isGlobal
                                    ? "Someone is typing…"
                                    : typingUsers.length === 1
                                      ? `${label(typingUsers[0])} is typing…`
                                      : typingUsers.length === 2
                                        ? `${label(typingUsers[0])} and ${label(typingUsers[1])} are typing…`
                                        : `${label(typingUsers[0])} and ${typingUsers.length - 1} others are typing…`}
                            </p>
                        )}
                        {isGlobal && (
                            <label className="sendAs">
                                Send as{" "}
                                <select
                                    value={anonymousGlobal ? "anonymous" : "profile"}
                                    onChange={(event) =>
                                        setAnonymousGlobal(event.target.value === "anonymous")
                                    }
                                >
                                    <option value="profile">{name}</option>
                                    <option value="anonymous">{localAnonName}</option>
                                </select>
                                {anonymousGlobal && (
                                    <small>
                                        {" "}
                                        This guest name is visible in Global and stored on this
                                        device.
                                    </small>
                                )}
                            </label>
                        )}
                        {picker && reactionMessage && (
                            <EmojiPicker
                                key={reactionMessage.id}
                                target={picker}
                                selected={reactionMessage?.reactions[me] ?? []}
                                onSelect={emoji => react(picker.id, emoji)}
                            />
                        )}
                        <Composer
                            key={room}
                            placeholder={"Message " + title(current)}
                            send={onSend}
                            onTyping={onTyping}
                        />
                    </div>
                )}
            </div>
            {!isGlobal && panel && (
                <aside>
                    <h3>
                        {group >= 0 ? "Members" : "Profile"}
                        <button title="Close" onClick={onTogglePanel}>
                            <X />
                        </button>
                    </h3>
                    {group >= 0 ? (
                        current.members.map(member)
                    ) : (
                        <center>
                            <Avatar id={dm} value={profiles[dm]} />
                            <h2>{label(dm)}</h2>
                            <p className="bio">{profiles[dm]?.bio}</p>
                            {mutualGroups.length > 0 && (
                                <>
                                    <h4>Mutual groups</h4>
                                    {mutualGroups.map(renderRoom)}
                                </>
                            )}
                        </center>
                    )}
                </aside>
            )}
        </div>
    );
}
