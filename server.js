const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

// 存放4个班级的实时音量数据
let classVolumes = {
    class1: 0,
    class2: 0,
    class3: 0,
    class4: 0
};

app.use(express.static('public')); // 托管静态网页文件

io.on('connection', (socket) => {
    console.log('有班级接入');

    // 1. 接收来自某个班级的音量更新
    socket.on('reportVolume', (data) => {
        // data 格式: { classId: 'class1', volume: 55 }
        if(data.classId && classVolumes.hasOwnProperty(data.classId)) {
            classVolumes[data.classId] = data.volume;
        }
    });

    // 2. 只有当连接断开时清理（可选，视需求而定）
});

// 3. 每隔一定时间（比如200毫秒）向所有连接的网页广播最新数据
// 这样做比每收到一次数据就广播一次要节省性能
setInterval(() => {
    io.emit('updateDashboard', classVolumes);
}, 200);

http.listen(3000, () => {
    console.log('服务器运行在 *:3000');
});