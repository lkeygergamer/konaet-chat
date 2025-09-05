// Socket.IO client
const socket = io();

socket.on('connect', () => {
    console.log('Connected to server');
});

socket.on('disconnect', () => {
    console.log('Disconnected from server');
});

socket.on('message', (data) => {
    console.log('New message:', data);
});

socket.on('user_status', (data) => {
    console.log('User status update:', data);
}); 