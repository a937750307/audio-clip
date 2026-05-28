// DOM 元素
    const dropArea = document.getElementById('dropArea');
    const audioInput = document.getElementById('audioInput');
    const audioPlayer = document.getElementById('audioPlayer');
    const uploadSection = document.getElementById('uploadSection');
    const audioProcessingSection = document.getElementById('audioProcessingSection');
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('progressBar');
    const progressPercent = document.getElementById('progressPercent');
    const fileName = document.getElementById('fileName');
    const totalDuration = document.getElementById('totalDuration');
    const fileSize = document.getElementById('fileSize');
    const fileFormat = document.getElementById('fileFormat');
    const startTime = document.getElementById('startTime');
    const endTime = document.getElementById('endTime');
    const startTimeDisplay = document.getElementById('startTimeDisplay');
    const endTimeDisplay = document.getElementById('endTimeDisplay');
    const timelineContainer = document.getElementById('timelineContainer');
    const playhead = document.getElementById('playhead');
    const timelineSelection = document.getElementById('timelineSelection');
    const startHandle = document.getElementById('startHandle');
    const endHandle = document.getElementById('endHandle');
    const addClipBtn = document.getElementById('addClipBtn');
    const clipsList = document.getElementById('clipsList');
    const clipCount = document.getElementById('clipCount');
    const exportBtn = document.getElementById('exportBtn');
    const clearClipsBtn = document.getElementById('clearClipsBtn');
    const helpBtn = document.getElementById('helpBtn');
    const aboutBtn = document.getElementById('aboutBtn');
    const helpModal = document.getElementById('helpModal');
    const aboutModal = document.getElementById('aboutModal');
    const closeHelpBtn = document.getElementById('closeHelpBtn');
    const closeAboutBtn = document.getElementById('closeAboutBtn');
    const segmentCount = document.getElementById('segmentCount');
    const splitEquallyBtn = document.getElementById('splitEquallyBtn');
     
    // 导出相关元素
    const exportPrefix = document.getElementById('exportPrefix');
    const exportFormat = document.getElementById('exportFormat');
    const exportProgressContainer = document.getElementById('exportProgressContainer');
    const exportProgressBar = document.getElementById('exportProgressBar');
    const exportStatus = document.getElementById('exportStatus');
    const exportCurrentClip = document.getElementById('exportCurrentClip');
    const exportPercentage = document.getElementById('exportPercentage');
    const cancelExportBtn = document.getElementById('cancelExportBtn');
 
    // 全局变量
    let audioContext;
    let audioBuffer;
    let totalSeconds = 0;
    let isDraggingStart = false;
    let isDraggingEnd = false;
    let clips = [];
    let clipIdCounter = 1;
    let exportAbortController = null;
 
    // 初始化事件监听
    function initEventListeners() {
      // 拖放上传事件
      dropArea.addEventListener('dragover', handleDragOver);
      dropArea.addEventListener('dragleave', handleDragLeave);
      dropArea.addEventListener('drop', handleDrop);
       
      // 文件选择事件
      audioInput.addEventListener('change', handleFileSelect);
       
      // 音频播放事件
      audioPlayer.addEventListener('loadedmetadata', handleLoadedMetadata);
      audioPlayer.addEventListener('timeupdate', updatePlayhead);
       
      // 时间轴交互事件
      timelineContainer.addEventListener('click', handleTimelineClick);
      startHandle.addEventListener('mousedown', startDragStart);
      endHandle.addEventListener('mousedown', startDragEnd);
      document.addEventListener('mousemove', handleDrag);
      document.addEventListener('mouseup', stopDrag);
       
      // 时间输入框事件
      startTime.addEventListener('change', updateTimelineFromInputs);
      endTime.addEventListener('change', updateTimelineFromInputs);
       
      // 按钮事件
      addClipBtn.addEventListener('click', addClip);
      exportBtn.addEventListener('click', exportClips);
      clearClipsBtn.addEventListener('click', clearAllClips);
       
      // 智能裁剪事件
      document.querySelectorAll('[data-duration]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const duration = parseInt(e.currentTarget.dataset.duration);
          createFixedLengthClips(duration);
        });
      });
       
      splitEquallyBtn.addEventListener('click', splitIntoEqualSegments);
       
      // 模态框事件
      helpBtn.addEventListener('click', () => helpModal.classList.remove('hidden'));
      aboutBtn.addEventListener('click', () => aboutModal.classList.remove('hidden'));
      closeHelpBtn.addEventListener('click', () => helpModal.classList.add('hidden'));
      closeAboutBtn.addEventListener('click', () => aboutModal.classList.add('hidden'));
       
      // 点击模态框外部关闭
      helpModal.addEventListener('click', (e) => {
        if (e.target === helpModal) helpModal.classList.add('hidden');
      });
      aboutModal.addEventListener('click', (e) => {
        if (e.target === aboutModal) aboutModal.classList.add('hidden');
      });
       
      // 导出相关事件
      cancelExportBtn.addEventListener('click', cancelExport);
    }
 
    // 拖放事件处理
    function handleDragOver(e) {
      e.preventDefault();
      dropArea.classList.add('border-primary', 'bg-primary/5');
    }
 
    function handleDragLeave() {
      dropArea.classList.remove('border-primary', 'bg-primary/5');
    }
 
    function handleDrop(e) {
      e.preventDefault();
      dropArea.classList.remove('border-primary', 'bg-primary/5');
       
      if (e.dataTransfer.files.length) {
        const file = e.dataTransfer.files[0];
        handleAudioFile(file);
      }
    }
 
    // 文件选择处理
    function handleFileSelect(e) {
      if (e.target.files.length) {
        const file = e.target.files[0];
        handleAudioFile(file);
      }
    }
 
    // 处理音频文件
    function handleAudioFile(file) {
      // 显示进度条
      progressContainer.classList.remove('hidden');
      fileName.textContent = file.name;
      progressBar.style.width = '0%';
      progressPercent.textContent = '0%';
       
      // 检查文件类型
      if (!file.type.startsWith('audio/')) {
        alert('请上传音频文件');
        progressContainer.classList.add('hidden');
        return;
      }
       
      // 读取文件
      const reader = new FileReader();
       
      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          progressBar.style.width = `${percent}%`;
          progressPercent.textContent = `${percent}%`;
        }
      };
       
      reader.onload = (e) => {
        // 设置音频源
        audioPlayer.src = URL.createObjectURL(file);
         
        // 显示文件信息
        fileSize.textContent = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
        fileFormat.textContent = file.type.split('/')[1].toUpperCase();
         
        // 解码音频获取详细信息
        initAudioContext(e.target.result);
         
        // 显示处理区域
        audioProcessingSection.classList.remove('hidden');
        uploadSection.classList.add('mb-2');
         
        // 滚动到处理区域
        audioProcessingSection.scrollIntoView({ behavior: 'smooth' });
      };
       
      reader.readAsArrayBuffer(file);
    }
 
    // 初始化音频上下文
    function initAudioContext(audioData) {
      if (audioContext) {
        audioContext.close();
      }
       
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
       
      audioContext.decodeAudioData(audioData, (buffer) => {
        audioBuffer = buffer;
        totalSeconds = buffer.duration;
         
        // 初始化时间轴选择
        startTime.value = formatTimeForInput(0);
        endTime.value = formatTimeForInput(Math.min(10, totalSeconds)); // 默认选择前10秒或整个音频
        updateTimelineFromInputs();
         
        // 隐藏进度条
        setTimeout(() => {
          progressContainer.classList.add('hidden');
        }, 500);
      });
    }
 
    // 音频元数据加载完成
    function handleLoadedMetadata() {
      totalSeconds = audioPlayer.duration;
      totalDuration.textContent = formatTime(totalSeconds);
    }
 
    // 更新播放头位置
    function updatePlayhead() {
      const currentTime = audioPlayer.currentTime;
      const percent = (currentTime / totalSeconds) * 100;
      playhead.style.left = `${percent}%`;
    }
 
    // 时间轴点击事件
    function handleTimelineClick(e) {
      if (isDraggingStart || isDraggingEnd) return;
       
      const rect = timelineContainer.getBoundingClientRect();
      const percent = ((e.clientX - rect.left) / rect.width) * 100;
      const time = (percent / 100) * totalSeconds;
       
      audioPlayer.currentTime = time;
      updatePlayhead();
    }
 
    // 拖动开始处理
    function startDragStart(e) {
      e.preventDefault();
      isDraggingStart = true;
      startHandle.classList.add('scale-150');
    }
 
    function startDragEnd(e) {
      e.preventDefault();
      isDraggingEnd = true;
      endHandle.classList.add('scale-150');
    }
 
    // 拖动处理
    function handleDrag(e) {
      if (!isDraggingStart && !isDraggingEnd) return;
       
      const rect = timelineContainer.getBoundingClientRect();
      let percent = ((e.clientX - rect.left) / rect.width) * 100;
      percent = Math.max(0, Math.min(100, percent));
       
      const startPercent = parseFloat(startHandle.style.left) || 0;
      const endPercent = parseFloat(endHandle.style.left) || 0;
       
      if (isDraggingStart) {
        // 确保开始点不超过结束点
        percent = Math.min(percent, endPercent - 1);
        startHandle.style.left = `${percent}%`;
      } else if (isDraggingEnd) {
        // 确保结束点不早于开始点
        percent = Math.max(percent, startPercent + 1);
        endHandle.style.left = `${percent}%`;
      }
       
      updateSelection();
      updateInputsFromTimeline();
    }
 
    // 停止拖动
    function stopDrag() {
      if (isDraggingStart) {
        isDraggingStart = false;
        startHandle.classList.remove('scale-150');
      }
       
      if (isDraggingEnd) {
        isDraggingEnd = false;
        endHandle.classList.remove('scale-150');
      }
    }
 
    // 更新选择区域
    function updateSelection() {
      const startPercent = parseFloat(startHandle.style.left) || 0;
      const endPercent = parseFloat(endHandle.style.left) || 0;
       
      timelineSelection.style.left = `${startPercent}%`;
      timelineSelection.style.width = `${endPercent - startPercent}%`;
      timelineSelection.classList.remove('hidden');
      startHandle.classList.remove('hidden');
      endHandle.classList.remove('hidden');
    }
 
    // 从时间轴更新输入框
    function updateInputsFromTimeline() {
      const startPercent = parseFloat(startHandle.style.left) || 0;
      const endPercent = parseFloat(endHandle.style.left) || 0;
       
      const startTimeVal = (startPercent / 100) * totalSeconds;
      const endTimeVal = (endPercent / 100) * totalSeconds;
       
      startTime.value = formatTimeForInput(startTimeVal);
      endTime.value = formatTimeForInput(endTimeVal);
       
      startTimeDisplay.textContent = formatTime(startTimeVal);
      endTimeDisplay.textContent = formatTime(endTimeVal);
    }
 
    // 从输入框更新时间轴
    function updateTimelineFromInputs() {
      const startTimeVal = parseTimeFromInput(startTime.value);
      const endTimeVal = parseTimeFromInput(endTime.value);
       
      // 验证时间
      const validStartTime = Math.max(0, Math.min(totalSeconds, startTimeVal));
      const validEndTime = Math.max(validStartTime + 0.1, Math.min(totalSeconds, endTimeVal));
       
      // 更新输入框为有效值
      if (startTimeVal !== validStartTime) {
        startTime.value = formatTimeForInput(validStartTime);
      }
      if (endTimeVal !== validEndTime) {
        endTime.value = formatTimeForInput(validEndTime);
      }
       
      // 计算百分比
      const startPercent = (validStartTime / totalSeconds) * 100;
      const endPercent = (validEndTime / totalSeconds) * 100;
       
      // 更新时间轴
      startHandle.style.left = `${startPercent}%`;
      endHandle.style.left = `${endPercent}%`;
       
      updateSelection();
      updateInputsFromTimeline(); // 更新显示
    }
 
    // 添加剪切片段
    function addClip() {
      const startTimeVal = parseTimeFromInput(startTime.value);
      const endTimeVal = parseTimeFromInput(endTime.value);
       
      // 验证时间
      if (startTimeVal >= endTimeVal || startTimeVal >= totalSeconds) {
        alert('请设置有效的开始和结束时间');
        return;
      }
       
      // 创建新片段
      const clip = {
        id: clipIdCounter++,
        start: startTimeVal,
        end: endTimeVal,
        duration: endTimeVal - startTimeVal
      };
       
      clips.push(clip);
      renderClipsList();
       
      // 更新按钮状态
      exportBtn.disabled = false;
       
      // 视觉反馈
      const clipElement = document.getElementById(`clip-${clip.id}`);
      if (clipElement) {
        clipElement.classList.add('ring-2', 'ring-primary');
        setTimeout(() => {
          clipElement.classList.remove('ring-2', 'ring-primary');
        }, 500);
      }
    }
 
    // 创建固定时长的片段
    function createFixedLengthClips(duration) {
      if (totalSeconds <= 0) return;
       
      // 清空现有片段
      clips = [];
       
      // 计算可以创建多少个完整片段
      const clipCount = Math.floor(totalSeconds / duration);
       
      // 如果剩余时间超过2秒，也作为一个片段
      const hasRemaining = (totalSeconds % duration) > 2;
      const totalClips = hasRemaining ? clipCount + 1 : clipCount;
       
      // 创建片段
      for (let i = 0; i < totalClips; i++) {
        const start = i * duration;
        let end = start + duration;
         
        // 最后一个片段可能需要调整
        if (i === totalClips - 1 && end > totalSeconds) {
          end = totalSeconds;
        }
         
        clips.push({
          id: clipIdCounter++,
          start,
          end,
          duration: end - start
        });
      }
       
      // 更新UI
      renderClipsList();
      exportBtn.disabled = false;
       
      // 显示提示
      showToast(`已创建 ${clips.length} 个${duration}秒片段`);
    }
 
    // 均等分割音频
    function splitIntoEqualSegments() {
      if (totalSeconds <= 0) return;
       
      const segments = parseInt(segmentCount.value);
      if (segments < 2) return;
       
      // 清空现有片段
      clips = [];
       
      // 计算每个片段的时长
      const segmentDuration = totalSeconds / segments;
       
      // 创建片段
      for (let i = 0; i < segments; i++) {
        const start = i * segmentDuration;
        const end = (i + 1) * segmentDuration;
         
        clips.push({
          id: clipIdCounter++,
          start,
          end: Math.min(end, totalSeconds), // 确保不超过总时长
          duration: Math.min(end, totalSeconds) - start
        });
      }
       
      // 更新UI
      renderClipsList();
      exportBtn.disabled = false;
       
      // 显示提示
      showToast(`已将音频均等分割为 ${segments} 段`);
    }
 
    // 清空所有片段
    function clearAllClips() {
      if (clips.length === 0) return;
       
      if (confirm(`确定要清空所有 ${clips.length} 个片段吗？`)) {
        clips = [];
        renderClipsList();
        exportBtn.disabled = true;
      }
    }
 
    // 渲染剪切片段列表
    function renderClipsList() {
      if (clips.length === 0) {
        clipsList.innerHTML = `
          <div class="text-center text-gray-500 py-8">
            <i class="fa fa-film text-2xl mb-2"></i>
            <p>还没有添加剪切片段</p>
          </div>
        `;
        clipCount.textContent = '0 段';
        return;
      }
       
      clipCount.textContent = `${clips.length} 段`;
      clipsList.innerHTML = '';
       
      clips.forEach((clip, index) => {
        const clipElement = document.createElement('div');
        clipElement.id = `clip-${clip.id}`;
        clipElement.className = 'bg-white rounded-lg p-3 shadow-sm hover:shadow transition-all duration-200 flex justify-between items-center';
         
        clipElement.innerHTML = `
          <div>
            <div class="font-medium">片段 ${index + 1}</div>
            <div class="text-sm text-gray-600">
              ${formatTime(clip.start)} - ${formatTime(clip.end)} 
              <span class="text-gray-500">(${formatTime(clip.duration)})</span>
            </div>
          </div>
          <div class="flex gap-2">
            <button class="play-clip text-primary hover:text-primary/80 p-1" data-id="${clip.id}">
              <i class="fa fa-play"></i>
            </button>
            <button class="delete-clip text-danger hover:text-danger/80 p-1" data-id="${clip.id}">
              <i class="fa fa-trash"></i>
            </button>
          </div>
        `;
         
        clipsList.appendChild(clipElement);
      });
       
      // 添加事件监听
      document.querySelectorAll('.play-clip').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const clipId = parseInt(e.currentTarget.dataset.id);
          playClip(clipId);
        });
      });
       
      document.querySelectorAll('.delete-clip').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const clipId = parseInt(e.currentTarget.dataset.id);
          deleteClip(clipId);
        });
      });
    }
 
    // 播放指定片段
    function playClip(clipId) {
      const clip = clips.find(c => c.id === clipId);
      if (!clip) return;
       
      audioPlayer.currentTime = clip.start;
      audioPlayer.play();
       
      // 自动暂停在片段结束
      const pauseAtEnd = () => {
        if (audioPlayer.currentTime >= clip.end) {
          audioPlayer.pause();
          audioPlayer.removeEventListener('timeupdate', pauseAtEnd);
        }
      };
       
      audioPlayer.addEventListener('timeupdate', pauseAtEnd);
       
      // 高亮当前播放的片段
      document.querySelectorAll('#clipsList > div').forEach(el => {
        el.classList.remove('bg-primary/5');
      });
      document.getElementById(`clip-${clipId}`).classList.add('bg-primary/5');
    }
 
    // 删除指定片段
    function deleteClip(clipId) {
      const clipElement = document.getElementById(`clip-${clipId}`);
      clipElement.classList.add('scale-95', 'opacity-0');
       
      setTimeout(() => {
        clips = clips.filter(c => c.id !== clipId);
        renderClipsList();
         
        // 更新按钮状态
        exportBtn.disabled = clips.length === 0;
      }, 200);
    }
 
    // 导出所有片段
    function exportClips() {
      if (!audioBuffer || clips.length === 0) return;
       
      // 显示导出进度弹窗
      exportProgressContainer.classList.remove('hidden');
      exportProgressBar.style.width = '0%';
      exportStatus.textContent = '正在准备导出...';
      exportCurrentClip.textContent = `片段 1/${clips.length}`;
      exportPercentage.textContent = '0%';
       
      // 创建中止控制器
      exportAbortController = new AbortController();
      const signal = exportAbortController.signal;
       
      // 处理每个片段
      const exportPromises = clips.map((clip, index) => {
        return new Promise((resolve, reject) => {
          if (signal.aborted) {
            reject(new Error('导出已取消'));
            return;
          }
           
          // 更新进度信息
          const progressPercent = Math.round((index / clips.length) * 100);
          updateExportProgress(progressPercent, index + 1, `正在处理片段 ${index + 1}...`);
           
          // 创建新的音频缓冲区（截取片段）
          const startSample = Math.floor(clip.start * audioBuffer.sampleRate);
          const endSample = Math.floor(clip.end * audioBuffer.sampleRate);
          const length = endSample - startSample;
           
          // 处理多声道（转为单声道）
          let channelData = [];
          if (audioBuffer.numberOfChannels === 1) {
            // 单声道直接使用
            const data = audioBuffer.getChannelData(0);
            channelData.push(new Float32Array(data.subarray(startSample, endSample)));
          } else {
            // 双声道合并为单声道
            const left = audioBuffer.getChannelData(0);
            const right = audioBuffer.getChannelData(1);
            const merged = new Float32Array(length);
            for (let i = 0; i < length; i++) {
              merged[i] = (left[startSample + i] + right[startSample + i]) / 2;
            }
            channelData.push(merged);
          }
           
          // 根据选择的格式编码
          const format = exportFormat.value;
          if (format === 'wav') {
            // WAV 编码
            encodeToWav(channelData[0], audioBuffer.sampleRate)
              .then(blob => {
                saveExportedFile(blob, clip, index);
                resolve();
              })
              .catch(reject);
          } else if (format === 'mp3') {
            // MP3 编码（使用 lamejs）
            encodeToMp3(channelData[0], audioBuffer.sampleRate)
              .then(blob => {
                saveExportedFile(blob, clip, index);
                resolve();
              })
              .catch(reject);
          }
        });
      });
       
      // 处理所有导出
      Promise.all(exportPromises)
        .then(() => {
          updateExportProgress(100, clips.length, '导出完成！');
          setTimeout(() => {
            exportProgressContainer.classList.add('hidden');
            showToast(`成功导出 ${clips.length} 个音频片段`);
          }, 1000);
        })
        .catch((error) => {
          if (error.message !== '导出已取消') {
            console.error('导出失败:', error);
            exportStatus.textContent = `导出失败: ${error.message}`;
            setTimeout(() => {
              exportProgressContainer.classList.add('hidden');
            }, 2000);
          }
        })
        .finally(() => {
          exportAbortController = null;
        });
    }
 
    // 将音频数据编码为 WAV 格式
    function encodeToWav(audioData, sampleRate) {
      return new Promise((resolve) => {
        const buffer = new ArrayBuffer(44 + audioData.length * 2);
        const view = new DataView(buffer);
         
        // 写入 WAV 文件头
        writeString(view, 0, 'RIFF');
        view.setUint32(4, 32 + audioData.length * 2, true);
        writeString(view, 8, 'WAVE');
        writeString(view, 12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true); // 单声道
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeString(view, 36, 'data');
        view.setUint32(40, audioData.length * 2, true);
         
        // 写入音频数据
        let offset = 44;
        for (let i = 0; i < audioData.length; i++) {
          view.setInt16(offset, audioData[i] * 0x7FFF, true);
          offset += 2;
        }
         
        const blob = new Blob([view], { type: 'audio/wav' });
        resolve(blob);
      });
    }
 
    // 将音频数据编码为 MP3 格式（使用 lamejs）
    function encodeToMp3(audioData, sampleRate) {
      return new Promise((resolve) => {
        // 初始化 lamejs 编码器（单声道，采样率，比特率128kbps）
        const mp3Encoder = new lamejs.Mp3Encoder(1, sampleRate, 128);
         
        // 转换音频数据格式：Float32(-1到1) → Int16(-32768到32767)
        const int16Array = new Int16Array(audioData.length);
        for (let i = 0; i < audioData.length; i++) {
          const val = audioData[i];
          int16Array[i] = val < 0 ? val * 32768 : val * 32767;
        }
         
        // 分块编码（lamejs 对单次处理的数据大小有限制）
        const mp3Data = [];
        const blockSize = 1152; // 单声道推荐块大小
        for (let i = 0; i < int16Array.length; i += blockSize) {
          const block = int16Array.subarray(i, i + blockSize);
          const mp3Buffer = mp3Encoder.encodeBuffer(block);
          if (mp3Buffer.length > 0) {
            mp3Data.push(mp3Buffer);
          }
        }
         
        // 完成编码，获取剩余数据
        const remainingBuffer = mp3Encoder.flush();
        if (remainingBuffer.length > 0) {
          mp3Data.push(remainingBuffer);
        }
         
        // 合并所有 MP3 数据并创建 Blob
        const blob = new Blob(mp3Data, { type: 'audio/mpeg' });
        resolve(blob);
      });
    }
 
    // 保存导出的文件
    function saveExportedFile(blob, clip, index) {
      const prefix = exportPrefix.value.trim() || 'clip';
      const format = exportFormat.value;
      const fileName = `${prefix}-${index + 1}_${formatTimeForFilename(clip.start)}-${formatTimeForFilename(clip.end)}.${format}`;
       
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
       
      // 模拟点击下载
      document.body.appendChild(a);
      a.click();
       
      // 清理
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);
    }
 
    // 更新导出进度
    function updateExportProgress(percent, current, status) {
      exportProgressBar.style.width = `${percent}%`;
      exportStatus.textContent = status;
      exportCurrentClip.textContent = `片段 ${current}/${clips.length}`;
      exportPercentage.textContent = `${percent}%`;
    }
 
    // 取消导出
    function cancelExport() {
      if (exportAbortController) {
        exportAbortController.abort();
        exportStatus.textContent = '导出已取消';
         
        setTimeout(() => {
          exportProgressContainer.classList.add('hidden');
        }, 1000);
      }
    }
 
    // 辅助函数：写入字符串到 DataView
    function writeString(view, offset, string) {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    }
 
    // 显示提示消息
    function showToast(message) {
      // 检查是否已有toast
      let toast = document.querySelector('.toast-notification');
       
      if (!toast) {
        // 创建toast元素
        toast = document.createElement('div');
        toast.className = 'toast-notification fixed bottom-4 right-4 bg-dark text-white px-4 py-2 rounded-lg shadow-lg z-50 transform translate-y-20 opacity-0 transition-all duration-300';
        document.body.appendChild(toast);
      }
       
      // 设置消息并显示
      toast.textContent = message;
      toast.classList.remove('translate-y-20', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
       
      // 3秒后隐藏
      setTimeout(() => {
        toast.classList.remove('translate-y-0', 'opacity-100');
        toast.classList.add('translate-y-20', 'opacity-0');
      }, 3000);
    }
 
    // 格式化时间 (用于显示)
    function formatTime(seconds) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.floor(seconds % 60);
      const milliseconds = Math.floor((seconds % 1) * 1000);
       
      return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
    }
 
    // 格式化时间 (用于输入框)
    function formatTimeForInput(seconds) {
      const date = new Date(seconds * 1000);
      return date.toISOString().slice(11, 23); // 提取 HH:MM:SS.sss 部分
    }
 
    // 从输入框解析时间
    function parseTimeFromInput(timeStr) {
      if (!timeStr) return 0;
       
      const parts = timeStr.split(':');
      if (parts.length !== 3) return 0;
       
      const [hours, minutes, secondsStr] = parts;
      const [seconds, milliseconds] = secondsStr.split('.').concat([0]);
       
      return (
        parseInt(hours, 10) * 3600 +
        parseInt(minutes, 10) * 60 +
        parseInt(seconds, 10) +
        parseInt(milliseconds, 10) / 1000
      );
    }
 
    // 格式化时间 (用于文件名)
    function formatTimeForFilename(seconds) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.floor(seconds % 60);
      const milliseconds = Math.floor((seconds % 1) * 1000);
       
      return `${minutes.toString().padStart(2, '0')}m${remainingSeconds.toString().padStart(2, '0')}s${milliseconds.toString().padStart(3, '0')}ms`;
    }
 
    // 初始化应用
    function initApp() {
      initEventListeners();
    }
 
    // 启动应用
    document.addEventListener('DOMContentLoaded', initApp);