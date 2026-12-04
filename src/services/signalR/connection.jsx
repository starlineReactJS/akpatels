import * as signalR from "@microsoft/signalr";
import { SIGNALR_CONNECTION_URL, SOCKET_URL, USE_SIGNAL_R } from "../../Config";
import { createContext, useEffect, useRef, useMemo } from "react";
import { useDispatch } from "react-redux";
import { setSignalRStatus } from "../../store/slices/userSlice";
import { SignalRServices } from "./service";
import { io } from "socket.io-client";

export const SignalRContaxt = createContext(null);

const Connection = ({ children }) => {
    const dispatch = useDispatch();

    const signalRConnect = useRef(null);
    const socketConnect = useRef(null);

    const connection = useMemo(() => {
        if (USE_SIGNAL_R) {
            if (!signalRConnect.current) {
                signalRConnect.current = new signalR.HubConnectionBuilder()
                    .withUrl(SIGNALR_CONNECTION_URL, {
                        skipNegotiation: true,
                        transport: signalR.HttpTransportType.WebSockets,
                    })
                    .withAutomaticReconnect()
                    .configureLogging(signalR.LogLevel.None)
                    .build();
            }
            return signalRConnect.current;
        } else {
            if (!socketConnect.current) {
                socketConnect.current = io(SOCKET_URL.IO, {
                    reconnection: true,
                    reconnectionAttempts: 5,
                    reconnectionDelay: 1000,
                });
            }
            return socketConnect.current;
        }
    }, []);

    // Start connection aur event listeners
    useEffect(() => {
        const conn = connection;

        const startConnection = async () => {
            try {
                if (USE_SIGNAL_R) {
                    if (conn.state === signalR.HubConnectionState.Disconnected) {
                        await conn.start();
                        dispatch(setSignalRStatus(true));
                    }
                } else {
                    dispatch(setSignalRStatus(true));
                }
            } catch (error) {
                console.error("❌ Error in SignalR/Socket connection:", error);
                dispatch(setSignalRStatus(false));
            }
        };

        startConnection();

        // Event Listeners
        if (USE_SIGNAL_R) {
            const handleReconnecting = () => dispatch(setSignalRStatus(false));
            const handleReconnected = () => dispatch(setSignalRStatus(true));
            const handleDisconnected = () => dispatch(setSignalRStatus(false));

            conn.onreconnecting(handleReconnecting);
            conn.onreconnected(handleReconnected);
            conn.onclose(handleDisconnected);

            return () => {
                conn.off("reconnecting", handleReconnecting);
                conn.off("reconnected", handleReconnected);
                conn.off("close", handleDisconnected);

                if (conn.state === signalR.HubConnectionState.Connected) {
                    conn.stop();
                }
            };
        } else {
            const handleConnect = () => dispatch(setSignalRStatus(true));
            const handleDisconnect = () => dispatch(setSignalRStatus(false));

            conn.on("connect", handleConnect);
            conn.on("disconnect", handleDisconnect);

            return () => {
                conn.off("connect", handleConnect);
                conn.off("disconnect", handleDisconnect);
                conn.disconnect();
            };
        }
    }, [connection, dispatch]);

    return (
        <SignalRContaxt.Provider value={connection}>
                {children}
        </SignalRContaxt.Provider>
    );
};

export default Connection;