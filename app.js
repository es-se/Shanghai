(function () {
  'use strict';

  const TILE_WIDTH = 64;
  const TILE_HEIGHT = 84;
  const COLUMN_STEP = 34;
  const ROW_STEP = 42;
  const LAYER_OFFSET_X = 8;
  const LAYER_OFFSET_Y = 8;

  function shuffle(array) {
    const list = array.slice();
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = list[i];
      list[i] = list[j];
      list[j] = temp;
    }
    return list;
  }

  function formatTime(seconds) {
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');
    return mm + ':' + ss;
  }

  function makeRect(startCol, endCol, row, z) {
    const tiles = [];
    for (let col = startCol; col <= endCol; col += 1) {
      tiles.push({ x: col, y: row, z: z });
    }
    return tiles;
  }

  function createTurtleLayout144() {
    const coords = [];
    const baseBounds = {
      0: [2, 11],
      1: [2, 11],
      2: [1, 12],
      3: [0, 13],
      4: [0, 13],
      5: [1, 12],
      6: [2, 11],
      7: [3, 10]
    };

    for (let row = 0; row <= 7; row += 1) {
      coords.push.apply(coords, makeRect(baseBounds[row][0], baseBounds[row][1], row, 0));
    }

    coords.push({ x: -2, y: 3, z: 0 }, { x: -1, y: 3, z: 0 }, { x: 14, y: 3, z: 0 }, { x: 15, y: 3, z: 0 });

    for (let row = 1; row <= 4; row += 1) {
      coords.push.apply(coords, makeRect(3, 10, row, 1));
    }

    for (let row = 2; row <= 4; row += 1) {
      coords.push.apply(coords, makeRect(5, 8, row, 2));
    }

    for (let row = 3; row <= 4; row += 1) {
      coords.push.apply(coords, makeRect(6, 7, row, 3));
    }

    coords.push({ x: 6, y: 3, z: 4 }, { x: 7, y: 3, z: 4 });

    return coords;
  }

  function buildTilePool() {
    const tiles = [];
    const suits = [
      { mark: '萬', prefix: 'm', family: 'character' },
      { mark: '筒', prefix: 'p', family: 'dot' },
      { mark: '索', prefix: 's', family: 'bamboo' }
    ];

    suits.forEach(function (suit) {
      for (let rank = 1; rank <= 9; rank += 1) {
        for (let copy = 0; copy < 4; copy += 1) {
          tiles.push({
            key: suit.prefix + rank,
            face: String(rank) + suit.mark,
            rank: rank,
            mark: suit.mark,
            group: suit.prefix + rank,
            family: suit.family
          });
        }
      }
    });

    [
      { face: '東', group: 'wind-east', family: 'wind', accent: 'black' },
      { face: '南', group: 'wind-south', family: 'wind', accent: 'black' },
      { face: '西', group: 'wind-west', family: 'wind', accent: 'black' },
      { face: '北', group: 'wind-north', family: 'wind', accent: 'black' },
      { face: '白', group: 'dragon-white', family: 'dragon', accent: 'blue' },
      { face: '發', group: 'dragon-green', family: 'dragon', accent: 'green' },
      { face: '中', group: 'dragon-red', family: 'dragon', accent: 'red' }
    ].forEach(function (tileDef) {
      for (let copy = 0; copy < 4; copy += 1) {
        tiles.push({
          key: tileDef.group,
          face: tileDef.face,
          group: tileDef.group,
          family: tileDef.family,
          accent: tileDef.accent
        });
      }
    });

    ['梅', '蘭', '菊', '竹'].forEach(function (face, index) {
      tiles.push({ key: 'flower-' + index, face: face, group: 'flower', family: 'flower', accent: 'red' });
    });
    ['春', '夏', '秋', '冬'].forEach(function (face, index) {
      tiles.push({ key: 'season-' + index, face: face, group: 'season', family: 'season', accent: 'green' });
    });

    return tiles;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getChineseRank(rank) {
    return ['','一','二','三','四','五','六','七','八','九'][rank] || String(rank);
  }

  function buildPips(rank) {
    return new Array(rank).fill('<span class="pip"></span>').join('');
  }

  function buildBamboos(rank) {
    return new Array(rank).fill('<span class="bamboo-stick"></span>').join('');
  }

  function renderTileMarkup(tile) {
    const safeFace = escapeHtml(tile.face);
    if (tile.family === 'character') {
      return '' +
        '<span class="corner top-left">' + safeFace + '</span>' +
        '<div class="tile-face family-character">' +
          '<div class="tile-rank red">' + getChineseRank(tile.rank) + '</div>' +
          '<div class="tile-suit">萬</div>' +
        '</div>' +
        '<span class="corner bottom-right">' + safeFace + '</span>';
    }

    if (tile.family === 'dot') {
      return '' +
        '<span class="corner top-left">' + safeFace + '</span>' +
        '<div class="tile-face family-dot">' +
          '<div class="pip-grid pip-count-' + tile.rank + '">' + buildPips(tile.rank) + '</div>' +
          '<div class="tile-caption">筒子</div>' +
        '</div>' +
        '<span class="corner bottom-right">' + safeFace + '</span>';
    }

    if (tile.family === 'bamboo') {
      return '' +
        '<span class="corner top-left">' + safeFace + '</span>' +
        '<div class="tile-face family-bamboo">' +
          '<div class="bamboo-grid bamboo-count-' + tile.rank + '">' + buildBamboos(tile.rank) + '</div>' +
          '<div class="tile-caption">索子</div>' +
        '</div>' +
        '<span class="corner bottom-right">' + safeFace + '</span>';
    }

    if (tile.family === 'wind' || tile.family === 'dragon') {
      return '' +
        '<span class="corner top-left">' + safeFace + '</span>' +
        '<div class="tile-face family-honor accent-' + (tile.accent || 'black') + '">' +
          '<div class="honor-char">' + safeFace + '</div>' +
          '<div class="tile-caption">字牌</div>' +
        '</div>' +
        '<span class="corner bottom-right">' + safeFace + '</span>';
    }

    if (tile.family === 'flower' || tile.family === 'season') {
      return '' +
        '<span class="corner top-left">' + safeFace + '</span>' +
        '<div class="tile-face family-special accent-' + (tile.accent || 'red') + '">' +
          '<div class="special-char">' + safeFace + '</div>' +
          '<div class="tile-caption">' + (tile.family === 'flower' ? '花牌' : '季節牌') + '</div>' +
        '</div>' +
        '<span class="corner bottom-right">' + safeFace + '</span>';
    }

    return '<span class="corner top-left">' + safeFace + '</span><span class="face">' + safeFace + '</span><span class="corner bottom-right">' + safeFace + '</span>';
  }

  function ShanghaiGame(doc) {
    this.doc = doc;
    this.ui = {
      board: doc.getElementById('board'),
      boardViewport: doc.getElementById('boardViewport'),
      boardScale: doc.getElementById('boardScale'),
      remainingCount: doc.getElementById('remainingCount'),
      moveCount: doc.getElementById('moveCount'),
      timer: doc.getElementById('timer'),
      message: doc.getElementById('message'),
      newGameBtn: doc.getElementById('newGameBtn'),
      shuffleBtn: doc.getElementById('shuffleBtn'),
      hintBtn: doc.getElementById('hintBtn'),
      fitBtn: doc.getElementById('fitBtn')
    };
    this.tiles = [];
    this.selectedIds = [];
    this.moveCount = 0;
    this.elapsedSeconds = 0;
    this.timerId = null;
    this.layout = createTurtleLayout144();
    this.bindEvents();
    this.startNewGame();
  }

  ShanghaiGame.prototype.bindEvents = function () {
    const self = this;
    this.ui.newGameBtn.addEventListener('click', function () { self.startNewGame(); });
    this.ui.shuffleBtn.addEventListener('click', function () { self.shuffleRemainingTiles(); });
    this.ui.hintBtn.addEventListener('click', function () { self.showHint(); });
    this.ui.fitBtn.addEventListener('click', function () { self.fitBoardToViewport(true); });
    this.ui.board.addEventListener('click', function (event) { self.handleBoardClick(event); });
    window.addEventListener('resize', function () { self.fitBoardToViewport(); });
  };

  ShanghaiGame.prototype.startNewGame = function () {
    const pool = shuffle(buildTilePool());
    this.tiles = this.layout.map(function (coord, index) {
      const tileData = pool[index];
      return {
        id: index,
        removed: false,
        x: coord.x,
        y: coord.y,
        z: coord.z,
        face: tileData.face,
        group: tileData.group,
        family: tileData.family,
        key: tileData.key,
        rank: tileData.rank,
        mark: tileData.mark,
        accent: tileData.accent
      };
    });

    this.selectedIds = [];
    this.moveCount = 0;
    this.elapsedSeconds = 0;
    this.restartTimer();
    this.render();
    this.fitBoardToViewport(true);
    this.setMessage('新しいゲームを開始しました。');
  };

  ShanghaiGame.prototype.restartTimer = function () {
    const self = this;
    window.clearInterval(this.timerId);
    this.ui.timer.textContent = '00:00';
    this.timerId = window.setInterval(function () {
      self.elapsedSeconds += 1;
      self.ui.timer.textContent = formatTime(self.elapsedSeconds);
    }, 1000);
  };

  ShanghaiGame.prototype.setMessage = function (text) {
    this.ui.message.textContent = text;
  };

  ShanghaiGame.prototype.getTileById = function (id) {
    return this.tiles.find(function (tile) { return tile.id === id; });
  };

  ShanghaiGame.prototype.getRemainingTiles = function () {
    return this.tiles.filter(function (tile) { return !tile.removed; });
  };

  ShanghaiGame.prototype.isCovered = function (tile) {
    return this.tiles.some(function (other) {
      if (other.removed || other.z !== tile.z + 1) {
        return false;
      }
      return Math.abs(other.x - tile.x) <= 1 && Math.abs(other.y - tile.y) <= 1;
    });
  };

  ShanghaiGame.prototype.isSideBlocked = function (tile, direction) {
    const offset = direction === 'left' ? -1 : 1;
    return this.tiles.some(function (other) {
      if (other.removed || other.z !== tile.z) {
        return false;
      }
      return other.x === tile.x + offset && other.y === tile.y;
    });
  };

  ShanghaiGame.prototype.isSelectable = function (tile) {
    if (tile.removed) {
      return false;
    }
    if (this.isCovered(tile)) {
      return false;
    }
    return !(this.isSideBlocked(tile, 'left') && this.isSideBlocked(tile, 'right'));
  };

  ShanghaiGame.prototype.getSelectableTiles = function () {
    const self = this;
    return this.getRemainingTiles().filter(function (tile) {
      return self.isSelectable(tile);
    });
  };

  ShanghaiGame.prototype.isMatch = function (first, second) {
    if (!first || !second) {
      return false;
    }
    return first.group === second.group;
  };

  ShanghaiGame.prototype.findAvailablePairs = function () {
    const selectable = this.getSelectableTiles();
    const pairs = [];
    for (let i = 0; i < selectable.length; i += 1) {
      for (let j = i + 1; j < selectable.length; j += 1) {
        if (this.isMatch(selectable[i], selectable[j])) {
          pairs.push([selectable[i], selectable[j]]);
        }
      }
    }
    return pairs;
  };

  ShanghaiGame.prototype.handleBoardClick = function (event) {
    const button = event.target.closest('.tile');
    if (!button) {
      return;
    }
    const tileId = Number(button.dataset.id);
    const tile = this.getTileById(tileId);
    if (!tile || !this.isSelectable(tile)) {
      this.setMessage('その牌は今は選べません。');
      return;
    }

    if (this.selectedIds.indexOf(tileId) >= 0) {
      this.selectedIds = this.selectedIds.filter(function (id) { return id !== tileId; });
      this.render();
      return;
    }

    if (this.selectedIds.length === 2) {
      this.selectedIds = [];
    }

    this.selectedIds.push(tileId);

    if (this.selectedIds.length === 2) {
      this.resolveSelectedPair();
    } else {
      this.setMessage('1枚選択しました。もう1枚選んでください。');
      this.render();
    }
  };

  ShanghaiGame.prototype.resolveSelectedPair = function () {
    const first = this.getTileById(this.selectedIds[0]);
    const second = this.getTileById(this.selectedIds[1]);

    if (!first || !second) {
      this.selectedIds = [];
      this.render();
      return;
    }

    if (this.isMatch(first, second)) {
      first.removed = true;
      second.removed = true;
      this.moveCount += 1;
      this.selectedIds = [];
      this.render();

      const remaining = this.getRemainingTiles().length;
      if (remaining === 0) {
        window.clearInterval(this.timerId);
        this.setMessage('クリアです！ ' + this.moveCount + '手 / ' + formatTime(this.elapsedSeconds) + ' で達成しました。');
        return;
      }

      if (this.findAvailablePairs().length === 0) {
        this.setMessage('消せる牌がありません。シャッフルをどうぞ。');
      } else {
        this.setMessage('2枚の牌を消しました。');
      }
      return;
    }

    this.selectedIds = [];
    this.setMessage('同じ牌のペアではありません。');
    this.render();
  };

  ShanghaiGame.prototype.shuffleRemainingTiles = function () {
    const remaining = this.getRemainingTiles();
    const shuffled = shuffle(remaining.map(function (tile) {
      return { face: tile.face, group: tile.group, family: tile.family, key: tile.key };
    }));

    remaining.forEach(function (tile, index) {
      tile.face = shuffled[index].face;
      tile.group = shuffled[index].group;
      tile.family = shuffled[index].family;
      tile.key = shuffled[index].key;
    });

    this.selectedIds = [];
    this.render();
    if (this.findAvailablePairs().length === 0) {
      this.setMessage('シャッフルしました。まだ詰んでいる可能性があります。');
    } else {
      this.setMessage('残り牌をシャッフルしました。');
    }
  };

  ShanghaiGame.prototype.showHint = function () {
    const pairs = this.findAvailablePairs();
    if (pairs.length === 0) {
      this.setMessage('ヒントがありません。シャッフルをどうぞ。');
      return;
    }
    const pair = pairs[Math.floor(Math.random() * pairs.length)];
    this.render([pair[0].id, pair[1].id]);
    this.setMessage('ヒントです： ' + pair[0].face + ' のペアが消せます。');
  };

  ShanghaiGame.prototype.fitBoardToViewport = function (forceCenter) {
    const viewportWidth = this.ui.boardViewport.clientWidth;
    const viewportHeight = this.ui.boardViewport.clientHeight;
    const boardWidth = this.ui.board.offsetWidth;
    const boardHeight = this.ui.board.offsetHeight;

    if (!viewportWidth || !viewportHeight || !boardWidth || !boardHeight) {
      return;
    }

    const widthScale = viewportWidth / boardWidth;
    const heightScale = viewportHeight / boardHeight;
    const scale = Math.min(1, Math.max(0.5, Math.min(widthScale, heightScale)));

    this.ui.boardScale.style.transform = 'scale(' + scale + ')';
    this.ui.boardScale.style.width = boardWidth + 'px';
    this.ui.boardScale.style.height = Math.ceil(boardHeight * scale) + 'px';

    if (forceCenter) {
      this.ui.boardViewport.scrollLeft = 0;
      this.ui.boardViewport.scrollTop = 0;
    }
  };

  ShanghaiGame.prototype.render = function (hintIds) {
    const board = this.ui.board;
    const hints = hintIds || [];
    board.innerHTML = '';

    const minX = Math.min.apply(null, this.tiles.map(function (tile) { return tile.x; }));
    const maxX = Math.max.apply(null, this.tiles.map(function (tile) { return tile.x; }));
    const maxY = Math.max.apply(null, this.tiles.map(function (tile) { return tile.y; }));
    const maxZ = Math.max.apply(null, this.tiles.map(function (tile) { return tile.z; }));

    const boardWidth = (maxX - minX + 2) * COLUMN_STEP + TILE_WIDTH + maxZ * LAYER_OFFSET_X + 80;
    const boardHeight = (maxY + 2) * ROW_STEP + TILE_HEIGHT + maxZ * LAYER_OFFSET_Y + 80;
    board.style.width = boardWidth + 'px';
    board.style.height = boardHeight + 'px';

    const sortedTiles = this.tiles.slice().sort(function (a, b) {
      if (a.z !== b.z) {
        return a.z - b.z;
      }
      if (a.y !== b.y) {
        return a.y - b.y;
      }
      return a.x - b.x;
    });

    for (let i = 0; i < sortedTiles.length; i += 1) {
      const tile = sortedTiles[i];
      if (tile.removed) {
        continue;
      }

      const button = this.doc.createElement('button');
      button.type = 'button';
      button.className = 'tile';
      button.dataset.id = String(tile.id);
      button.style.left = (40 + (tile.x - minX) * COLUMN_STEP + tile.z * LAYER_OFFSET_X) + 'px';
      button.style.top = (30 + tile.y * ROW_STEP - tile.z * LAYER_OFFSET_Y) + 'px';
      button.style.zIndex = String(100 + tile.z * 10 + tile.y);

      if (this.isSelectable(tile)) {
        button.classList.add('selectable');
      } else {
        button.classList.add('blocked');
      }
      if (this.selectedIds.indexOf(tile.id) >= 0) {
        button.classList.add('selected');
      }
      if (hints.indexOf(tile.id) >= 0) {
        button.classList.add('hint');
      }
      button.classList.add('family-' + tile.family);
      button.innerHTML = renderTileMarkup(tile);
      board.appendChild(button);
    }

    this.ui.remainingCount.textContent = String(this.getRemainingTiles().length);
    this.ui.moveCount.textContent = String(this.moveCount);
    this.fitBoardToViewport();
  };

  window.addEventListener('DOMContentLoaded', function () {
    window.shanghaiGame = new ShanghaiGame(document);
  });
})();
