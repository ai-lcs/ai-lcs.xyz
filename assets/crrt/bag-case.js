/* Browser-only case study. Readings and settling time are illustrative. */
(() => {
  let dispose = () => {};
  window.disposeCRRTCase = () => dispose();

  window.mountCRRTCase = root => {
    dispose();
    root.innerHTML = `
      <section class="bag-lab" aria-labelledby="bag-title">
        <header class="bag-heading">
          <p>运行中的一次换袋</p>
          <h2 id="bag-title">软件什么时候可以恢复？</h2>
          <p>CVVH 运行期间更换置换液袋。发出请求后，观察设备传回的变化，再确认恢复。</p>
        </header>
        <ol class="bag-timeline" aria-label="设备运行流程">
          <li>准备</li><li>运行</li><li>换袋</li><li>继续运行</li><li>结束</li>
        </ol>
        <div class="bag-console">
          <div class="bag-command">
            <h3>操作请求</h3>
            <h4 data-bag="stage"></h4>
            <p data-bag="instruction"></p>
            <button class="bag-primary" data-bag="action" type="button"></button>
            <button class="bag-restart" data-bag="restart" type="button">从头再来</button>
          </div>
          <div class="bag-feedback">
            <h3>设备反馈</h3>
            <dl><div><dt>控制状态</dt><dd data-bag="control"></dd></div>
                <div><dt>置换泵</dt><dd data-bag="pump"></dd></div>
                <div><dt>称重反馈</dt><dd data-bag="scale"></dd></div></dl>
            <div class="bag-chart">
              <svg aria-hidden="true" viewBox="0 0 320 60" preserveAspectRatio="none">
                <path class="bag-grid" d="M0 10H320 M0 30H320 M0 50H320"></path>
                <path class="bag-trace"></path>
              </svg>
              <span>袋重走势 · 合成信号</span>
            </div>
          </div>
        </div>
        <p class="bag-receipt" role="status" aria-live="polite" aria-atomic="true"></p>
        <details><summary>这个案例怎样对应到项目？</summary>
          <p>团队的 CVVH 控制流程可以进入置换液袋换袋状态，确认后结束旧袋记录、接续累计量并恢复。端到端测试用虚拟挂袋命令模拟更换，等待称重稳定后再提交确认。</p>
          <p>网页将这段过程压缩为一次短实验。图中的称重曲线和等待时长是教学示意。</p>
        </details>
      </section>`;

    const states = {
      running: ['运行中', '先发出一次换袋请求，观察控制状态和泵的反馈。', '请求换置换液袋', '运行', '运转', '旧袋逐渐变轻', 'M0 32L40 33 80 35 120 38 160 40 200 42 240 44 280 46 320 49', '虚拟设备正在运行。'],
      paused: ['已进入换袋', '此时可以模拟挂上新袋。留意称重反馈何时趋于稳定。', '模拟挂上新袋', '换袋暂停', '暂停', '旧袋待读取新重量', 'M0 32L85 38 150 44 210 46 320 46', '已收到换袋请求，置换泵已暂停。'],
      settling: ['新袋已挂上', '新袋刚挂稳时，称重读数会波动。请观察反馈。', '等待称重稳定', '换袋暂停', '暂停', '读数波动中', 'M0 47H62L90 7 109 23 129 11 147 19 172 13 193 17 215 14 242 16 261 15', '挂袋动作已完成。等待称重反馈稳定。'],
      ready: ['可以确认换袋', '重量已经稳定。确认后，控制器将接续旧袋的累计记录。', '确认换袋并恢复', '等待确认', '暂停', '新袋重量稳定', 'M0 47H62L90 7 109 23 129 11 147 19 172 13 193 17 215 14 242 16 261 15H320', '称重已稳定，现可确认换袋。'],
      complete: ['已接续运行', '旧袋记录已结束，新袋接续同一次运行的累计量。', '再体验一次', '恢复运行', '运转', '新袋逐渐变轻', 'M0 15H60L100 16 140 18 180 20 220 22 260 24 320 27', '换袋确认完成，累计量接续，置换泵恢复运行。']
    };
    const find = key => root.querySelector('[data-bag="' + key + '"]');
    const action = find('action');
    const restart = find('restart');
    let state, timer;
    function render(next) {
      state = next;
      const [title, instruction, command, control, pump, scale, trace, receipt] = states[state];
      find('stage').textContent = title;
      find('instruction').textContent = instruction;
      action.textContent = command;
      action.setAttribute('aria-disabled', String(state === 'settling'));
      restart.hidden = state === 'running' || state === 'complete';
      find('control').textContent = control;
      find('pump').textContent = pump;
      find('scale').textContent = scale;
      root.querySelector('.bag-trace').setAttribute('d', trace);
      root.querySelector('.bag-receipt').textContent = receipt;
      const position = state === 'running' ? 1 : state === 'complete' ? 3 : 2;
      root.querySelectorAll('.bag-timeline li').forEach((item,i) => {
        if (i === position) item.setAttribute('aria-current','step');
        else item.removeAttribute('aria-current');
      });
    }
    function reset() {
      clearTimeout(timer);
      render('running');
    }
    action.onclick = () => {
      if (state === 'running') render('paused');
      else if (state === 'paused') {
        render('settling');
        timer = setTimeout(() => render('ready'), 2300);
      } else if (state === 'ready') render('complete');
      else if (state === 'complete') reset();
    };
    restart.onclick = () => { reset(); action.focus(); };
    dispose = () => {
      clearTimeout(timer);
      action.onclick = restart.onclick = null;
      dispose = () => {};
    };
    reset();
  };
})();
