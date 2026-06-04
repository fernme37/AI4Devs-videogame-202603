const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const PLAYER_SPEED = 250;
const BULLET_SPEED = 620;
const ENEMY_SPEED = 250;
const PLANE_HEALTH = 3;

const AIRPLANES = [
  {
    key: 'plane-falcon',
    name: 'Falcon',
    path: 'assets/images/plane-falcon.svg',
    tint: 0xd9363e
  },
  {
    key: 'plane-raptor',
    name: 'Raptor',
    path: 'assets/images/plane-raptor.svg',
    tint: 0xffd447
  },
  {
    key: 'plane-phantom',
    name: 'Phantom',
    path: 'assets/images/plane-phantom.svg',
    tint: 0x33c6a6
  }
];

class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.load.svg('menu-background', 'assets/images/menu-background.svg', { width: GAME_WIDTH, height: GAME_HEIGHT });
    AIRPLANES.forEach((plane) => {
      this.load.svg(plane.key, plane.path, { width: 96, height: 64 });
    });
    this.load.audio('shoot-sound', 'assets/audio/shoot.wav');
    this.load.audio('laser-sound', 'assets/audio/laser.wav');
    this.load.audio('bomb-sound', 'assets/audio/bomb.wav');
    this.load.audio('explosion-sound', 'assets/audio/explosion.wav');
    this.load.audio('sad-sound', 'assets/audio/sad.wav');
  }

  create() {
    createGeneratedTextures(this);
    this.scene.start('HomeScene');
  }
}

class HomeScene extends Phaser.Scene {
  constructor() {
    super('HomeScene');
    this.selectedPlane = AIRPLANES[0];
    this.selectedPlaneIndex = 0;
    this.focusedHomeControl = 'plane';
    this.homeStartLocked = false;
  }

  create() {
    this.homeStartLocked = false;
    this.focusedHomeControl = 'plane';
    addBackground(this);

    this.add.text(GAME_WIDTH / 2, 72, 'Avioncitos FCM', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '52px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#0b1020',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 126, 'Choose your airplane', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '24px',
      color: '#e8f6ff',
      stroke: '#0b1020',
      strokeThickness: 4
    }).setOrigin(0.5);

    const cards = [];
    AIRPLANES.forEach((plane, index) => {
      const x = 260 + index * 220;
      const card = this.add.rectangle(x, 270, 170, 150, 0x10213b, 0.78)
        .setStrokeStyle(4, plane.key === this.selectedPlane.key ? 0xffd447 : 0xd6f4ff, 0.95)
        .setInteractive({ useHandCursor: true });
      const sprite = this.add.image(x, 246, plane.key).setScale(1.18);
      const label = this.add.text(x, 326, plane.name, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffffff'
      }).setOrigin(0.5);

      card.on('pointerdown', () => {
        this.selectedPlaneIndex = index;
        this.focusedHomeControl = 'plane';
        this.updateHomeFocus(cards, startButton);
      });

      cards.push({ card, plane, sprite, label });
    });

    const startButton = makeButton(this, GAME_WIDTH / 2, 430, 230, 64, 'START', 0xe13d3d, 0xffd447);
    startButton.hitZone.on('pointerdown', () => {
      this.startGame();
    });

    this.input.keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.ENTER,
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT
    ]);

    this.input.keyboard.on('keydown-LEFT', () => {
      this.focusedHomeControl = 'plane';
      this.selectedPlaneIndex = Phaser.Math.Wrap(this.selectedPlaneIndex - 1, 0, AIRPLANES.length);
      this.updateHomeFocus(cards, startButton);
    });

    this.input.keyboard.on('keydown-RIGHT', () => {
      this.focusedHomeControl = 'plane';
      this.selectedPlaneIndex = Phaser.Math.Wrap(this.selectedPlaneIndex + 1, 0, AIRPLANES.length);
      this.updateHomeFocus(cards, startButton);
    });

    this.input.keyboard.on('keydown-UP', () => {
      this.focusedHomeControl = 'plane';
      this.updateHomeFocus(cards, startButton);
    });

    this.input.keyboard.on('keydown-DOWN', () => {
      this.focusedHomeControl = 'start';
      this.updateHomeFocus(cards, startButton);
    });

    this.input.keyboard.on('keydown-ENTER', () => {
      this.startGame();
    });

    this.updateHomeFocus(cards, startButton);
  }

  updateHomeFocus(cards, startButton) {
    this.selectedPlane = AIRPLANES[this.selectedPlaneIndex];

    cards.forEach(({ card, plane }, index) => {
      const isSelected = index === this.selectedPlaneIndex;
      const isFocused = this.focusedHomeControl === 'plane' && isSelected;
      card.setStrokeStyle(isFocused ? 6 : 4, isSelected ? 0xffd447 : 0xd6f4ff, isSelected ? 1 : 0.82);
      card.setFillStyle(0x10213b, isFocused ? 0.92 : 0.78);
    });

    startButton.body.setStrokeStyle(
      this.focusedHomeControl === 'start' ? 6 : 4,
      this.focusedHomeControl === 'start' ? 0xffffff : 0xffd447,
      1
    );
  }

  startGame() {
    if (this.homeStartLocked) {
      return;
    }

    this.homeStartLocked = true;
    this.scene.start('GameScene', {
      level: 1,
      planeKey: this.selectedPlane.key
    });
  }
}

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    data = data || {};
    this.level = data.level || 1;
    this.planeKey = data.planeKey || AIRPLANES[0].key;
    this.destroyedEnemies = 0;
    this.enemyTotal = 4 + this.level;
    this.lastShotTime = 0;
    this.lastBombTime = 0;
  }

  create() {
    addBackground(this);
    this.createHud();
    this.createPlayer();
    this.createGroups();
    this.createEnemies();
    this.createControls();
    this.createCollisions();
  }

  update(time) {
    this.updatePlayerMovement();
    this.handlePlayerShooting(time);
    this.recyclePlayerShots();
    this.recycleEnemyShots();
    this.updateEnemies(time);
  }

  createHud() {
    this.levelText = this.add.text(18, 14, `Level ${this.level} / 3`, hudTextStyle());
    this.lifeText = this.add.text(18, 44, `Life: ${PLANE_HEALTH}`, hudTextStyle());
    this.enemyText = this.add.text(GAME_WIDTH - 18, 14, `Enemies: ${this.enemyTotal}`, hudTextStyle()).setOrigin(1, 0);
    this.add.text(GAME_WIDTH - 18, 44, 'Space: fire   Ctrl+Space: bomb', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      color: '#dff6ff',
      stroke: '#08131f',
      strokeThickness: 3
    }).setOrigin(1, 0);
  }

  createPlayer() {
    this.player = this.physics.add.image(110, GAME_HEIGHT / 2, this.planeKey);
    this.player.setCollideWorldBounds(true);
    this.player.setScale(0.88);
    this.player.health = PLANE_HEALTH;
    this.player.setCircle(22, 16, 10);
  }

  createGroups() {
    this.playerBullets = this.physics.add.group({ maxSize: 48 });
    this.playerBombs = this.physics.add.group({ maxSize: 4 });
    this.enemies = this.physics.add.group();
    this.enemyShots = this.physics.add.group({ maxSize: 90 });
  }

  createEnemies() {
    for (let index = 0; index < this.enemyTotal; index += 1) {
      const plane = Phaser.Utils.Array.GetRandom(AIRPLANES);
      const enemy = this.enemies.create(
        GAME_WIDTH + 100 + index * 95,
        Phaser.Math.Between(86, GAME_HEIGHT - 70),
        plane.key
      );

      enemy.setScale(0.75);
      enemy.setFlipX(true);
      enemy.setVelocityX(-ENEMY_SPEED);
      enemy.setCircle(22, 16, 10);
      enemy.health = PLANE_HEALTH;
      enemy.nextShot = Phaser.Math.Between(700, 1900);
      enemy.isDestroyed = false;
    }
  }

  createControls() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.ctrlKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.CTRL);
    this.input.keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT
    ]);
  }

  createCollisions() {
    this.physics.add.overlap(this.playerBullets, this.enemies, this.hitEnemy, null, this);
    this.physics.add.overlap(this.playerBombs, this.enemies, this.bombEnemy, null, this);
    this.physics.add.overlap(this.enemyShots, this.player, this.hitPlayer, null, this);
    this.physics.add.overlap(this.enemies, this.player, this.enemyHitsPlayer, null, this);
  }

  updatePlayerMovement() {
    this.player.setVelocity(0);

    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-PLAYER_SPEED);
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(PLAYER_SPEED);
    }

    if (this.cursors.up.isDown) {
      this.player.setVelocityY(-PLAYER_SPEED);
    } else if (this.cursors.down.isDown) {
      this.player.setVelocityY(PLAYER_SPEED);
    }
  }

  handlePlayerShooting(time) {
    if (!this.player.active) {
      return;
    }

    if (this.ctrlKey.isDown && Phaser.Input.Keyboard.JustDown(this.cursors.space) && time > this.lastBombTime + 800) {
      this.fireBomb();
      this.lastBombTime = time;
      return;
    }

    if (this.cursors.space.isDown && !this.ctrlKey.isDown && time > this.lastShotTime + 170) {
      this.fireBullet();
      this.lastShotTime = time;
    }
  }

  fireBullet() {
    const bullet = this.playerBullets.get(this.player.x + 42, this.player.y, 'player-bullet');
    if (!bullet) {
      return;
    }

    bullet.setActive(true);
    bullet.setVisible(true);
    bullet.body.enable = true;
    bullet.setVelocityX(BULLET_SPEED);
    bullet.setCircle(5);
    this.sound.play('shoot-sound', { volume: 0.35 });
  }

  fireBomb() {
    const bomb = this.playerBombs.get(this.player.x + 48, this.player.y, 'player-bomb');
    if (!bomb) {
      return;
    }

    bomb.setActive(true);
    bomb.setVisible(true);
    bomb.body.enable = true;
    bomb.setVelocityX(BULLET_SPEED);
    bomb.setScale(1);
    bomb.setCircle(13);
    this.sound.play('bomb-sound', { volume: 0.48 });
  }

  recyclePlayerShots() {
    this.playerBullets.children.each((bullet) => {
      if (bullet.active && bullet.x > GAME_WIDTH + 30) {
        disableBody(bullet);
      }
    });

    this.playerBombs.children.each((bomb) => {
      if (bomb.active && bomb.x > GAME_WIDTH + 40) {
        disableBody(bomb);
      }
    });
  }

  recycleEnemyShots() {
    this.enemyShots.children.each((shot) => {
      if (shot.active && (shot.x < -40 || shot.y > GAME_HEIGHT + 60)) {
        disableBody(shot);
      }
    });
  }

  updateEnemies(time) {
    this.enemies.children.each((enemy) => {
      if (!enemy.active || enemy.isDestroyed) {
        return;
      }

      if (enemy.x < -70) {
        this.respawnEnemy(enemy);
      }

      if (time > enemy.nextShot) {
        this.fireEnemyShot(enemy);
        enemy.nextShot = time + Phaser.Math.Between(850, 1900);
      }
    });
  }

  respawnEnemy(enemy) {
    enemy.x = GAME_WIDTH + Phaser.Math.Between(80, 260);
    enemy.y = Phaser.Math.Between(80, GAME_HEIGHT - 70);
    enemy.setVelocityX(-ENEMY_SPEED);
  }

  fireEnemyShot(enemy) {
    const shotTypes = ['enemy-bullet', 'enemy-laser', 'enemy-bomb'];
    const texture = Phaser.Utils.Array.GetRandom(shotTypes);
    const shot = this.enemyShots.get(enemy.x - 46, enemy.y, texture);
    if (!shot) {
      return;
    }

    shot.setActive(true);
    shot.setVisible(true);
    shot.body.enable = true;
    shot.setTexture(texture);
    shot.setVelocityX(-BULLET_SPEED);
    shot.setVelocityY(texture === 'enemy-bomb' ? 110 : 0);
    shot.damage = 1;
    shot.setCircle(texture === 'enemy-bomb' ? 9 : 5);
    this.sound.play(texture === 'enemy-laser' ? 'laser-sound' : 'shoot-sound', { volume: 0.25 });
  }

  hitEnemy(bullet, enemy) {
    if (!enemy.active || enemy.isDestroyed) {
      return;
    }

    disableBody(bullet);
    enemy.health -= 1;
    enemy.setTint(0xfff3a3);
    this.time.delayedCall(90, () => enemy.clearTint());

    if (enemy.health <= 0) {
      this.destroyEnemy(enemy);
    }
  }

  bombEnemy(bomb, enemy) {
    if (!enemy.active || enemy.isDestroyed) {
      return;
    }

    disableBody(bomb);
    enemy.health = 0;
    this.destroyEnemy(enemy);
  }

  destroyEnemy(enemy) {
    enemy.isDestroyed = true;
    enemy.setVelocity(0);
    enemy.disableBody(true, true);
    createExplosion(this, enemy.x, enemy.y);
    this.sound.play('explosion-sound', { volume: 0.5 });
    this.destroyedEnemies += 1;
    this.enemyText.setText(`Enemies: ${this.enemyTotal - this.destroyedEnemies}`);

    if (this.destroyedEnemies >= this.enemyTotal) {
      this.completeLevel();
    }
  }

  hitPlayer(player, shot) {
    if (!player.active) {
      return;
    }

    disableBody(shot);
    this.damagePlayer();
  }

  enemyHitsPlayer(player, enemy) {
    if (!player.active || enemy.isDestroyed) {
      return;
    }

    this.destroyEnemy(enemy);
    this.damagePlayer();
  }

  damagePlayer() {
    this.player.health -= 1;
    this.lifeText.setText(`Life: ${this.player.health}`);
    this.cameras.main.shake(120, 0.006);
    this.player.setTint(0xff5f5f);
    this.time.delayedCall(130, () => this.player.clearTint());

    if (this.player.health <= 0) {
      this.player.disableBody(true, true);
      createExplosion(this, this.player.x, this.player.y);
      this.sound.play('explosion-sound', { volume: 0.6 });
      this.time.delayedCall(700, () => {
        this.scene.start('EndScene', {
          result: 'lose',
          planeKey: this.planeKey
        });
      });
    }
  }

  completeLevel() {
    this.physics.pause();

    if (this.level >= 3) {
      this.time.delayedCall(900, () => {
        this.scene.start('EndScene', {
          result: 'win',
          planeKey: this.planeKey
        });
      });
      return;
    }

    const nextText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, `Level ${this.level} cleared`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#0b1020',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.tweens.add({
      targets: nextText,
      alpha: 0.1,
      yoyo: true,
      duration: 260,
      repeat: 3
    });

    this.time.delayedCall(1400, () => {
      this.scene.start('GameScene', {
        level: this.level + 1,
        planeKey: this.planeKey
      });
    });
  }
}

class EndScene extends Phaser.Scene {
  constructor() {
    super('EndScene');
    this.focusedEndButton = 'start';
    this.endActionLocked = false;
  }

  init(data) {
    data = data || {};
    this.result = data.result;
    this.planeKey = data.planeKey || AIRPLANES[0].key;
    this.focusedEndButton = 'start';
    this.endActionLocked = false;
  }

  create() {
    addBackground(this);

    const isWin = this.result === 'win';
    const title = isWin ? 'You are the winner!' : 'You lost';
    const color = isWin ? '#fff26d' : '#ff7676';

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 640, 290, 0x0b1020, 0.78)
      .setStrokeStyle(4, isWin ? 0xffd447 : 0xff7676, 0.95);

    this.add.text(GAME_WIDTH / 2, 206, title, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '54px',
      fontStyle: 'bold',
      color,
      stroke: '#080b12',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.add.image(GAME_WIDTH / 2, 292, this.planeKey).setScale(1.1);

    const startButton = makeButton(this, GAME_WIDTH / 2 - 130, 404, 190, 58, 'START', 0xe13d3d, 0xffd447);
    const resumeButton = makeButton(this, GAME_WIDTH / 2 + 130, 404, 190, 58, 'RESUME', 0x1b75d0, 0xd6f4ff);

    startButton.hitZone.on('pointerdown', () => {
      this.restartGame();
    });

    resumeButton.hitZone.on('pointerdown', () => {
      this.resumeHome();
    });

    this.input.keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.ENTER,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT
    ]);

    this.input.keyboard.on('keydown-LEFT', () => {
      this.focusedEndButton = 'start';
      this.updateEndFocus(startButton, resumeButton);
    });

    this.input.keyboard.on('keydown-RIGHT', () => {
      this.focusedEndButton = 'resume';
      this.updateEndFocus(startButton, resumeButton);
    });

    this.input.keyboard.on('keydown-ENTER', () => {
      if (this.focusedEndButton === 'start') {
        this.restartGame();
        return;
      }

      this.resumeHome();
    });

    this.updateEndFocus(startButton, resumeButton);

    if (!isWin) {
      this.sound.play('sad-sound', { volume: 0.55 });
    }
  }

  updateEndFocus(startButton, resumeButton) {
    startButton.body.setStrokeStyle(this.focusedEndButton === 'start' ? 6 : 4, this.focusedEndButton === 'start' ? 0xffffff : 0xffd447, 1);
    resumeButton.body.setStrokeStyle(this.focusedEndButton === 'resume' ? 6 : 4, this.focusedEndButton === 'resume' ? 0xffffff : 0xd6f4ff, 1);
  }

  restartGame() {
    if (this.endActionLocked) {
      return;
    }

    this.endActionLocked = true;
    this.scene.start('GameScene', {
      level: 1,
      planeKey: this.planeKey
    });
  }

  resumeHome() {
    if (this.endActionLocked) {
      return;
    }

    this.endActionLocked = true;
    this.scene.start('HomeScene');
  }
}

function addBackground(scene) {
  scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'menu-background');
  scene.add.tileSprite(GAME_WIDTH / 2, 118, GAME_WIDTH, 190, 'cloud-lines').setAlpha(0.28);
}

function makeButton(scene, x, y, width, height, label, fillColor, borderColor) {
  const container = scene.add.container(x, y);
  const shadow = scene.add.rectangle(0, 6, width, height, 0x06101d, 0.36);
  const body = scene.add.rectangle(0, 0, width, height, fillColor, 1)
    .setStrokeStyle(4, borderColor, 1);
  const text = scene.add.text(0, 0, label, {
    fontFamily: 'Arial, sans-serif',
    fontSize: '26px',
    fontStyle: 'bold',
    color: '#ffffff',
    stroke: '#172033',
    strokeThickness: 4
  }).setOrigin(0.5);

  container.add([shadow, body, text]);
  container.setSize(width, height);
  const hitZone = scene.add.zone(x, y, width, height)
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });

  hitZone.on('pointerover', () => body.setAlpha(0.88));
  hitZone.on('pointerout', () => body.setAlpha(1));
  hitZone.on('pointerdown', () => body.setScale(0.98, 0.98));
  hitZone.on('pointerup', () => body.setScale(1, 1));
  hitZone.on('pointerupoutside', () => body.setScale(1, 1));

  return { container, body, text, hitZone };
}

function hudTextStyle() {
  return {
    fontFamily: 'Arial, sans-serif',
    fontSize: '20px',
    fontStyle: 'bold',
    color: '#ffffff',
    stroke: '#08131f',
    strokeThickness: 4
  };
}

function disableBody(sprite) {
  sprite.body.enable = false;
  sprite.setActive(false);
  sprite.setVisible(false);
  sprite.setVelocity(0);
}

function createExplosion(scene, x, y) {
  for (let index = 0; index < 18; index += 1) {
    const puff = scene.add.image(x, y, index % 3 === 0 ? 'fire-puff' : 'smoke-puff');
    puff.setScale(Phaser.Math.FloatBetween(0.35, 0.9));
    puff.setAlpha(0.88);

    scene.tweens.add({
      targets: puff,
      x: x + Phaser.Math.Between(-62, 62),
      y: y + Phaser.Math.Between(-48, 48),
      alpha: 0,
      scale: puff.scaleX + Phaser.Math.FloatBetween(0.35, 0.8),
      duration: Phaser.Math.Between(520, 940),
      ease: 'Sine.easeOut',
      onComplete: () => puff.destroy()
    });
  }
}

function createGeneratedTextures(scene) {
  const graphics = scene.add.graphics();

  graphics.lineStyle(3, 0xffffff, 0.55);
  for (let index = 0; index < 5; index += 1) {
    const startX = index * 210 - 70;
    const startY = 80 + index * 22;
    const controlX = index * 210 + 50;
    const controlY = 25 + index * 16;
    const endX = index * 210 + 190;
    const endY = 74 + index * 20;
    let previousX = startX;
    let previousY = startY;

    for (let step = 1; step <= 16; step += 1) {
      const t = step / 16;
      const curveX = ((1 - t) * (1 - t) * startX) + (2 * (1 - t) * t * controlX) + (t * t * endX);
      const curveY = ((1 - t) * (1 - t) * startY) + (2 * (1 - t) * t * controlY) + (t * t * endY);
      graphics.lineBetween(previousX, previousY, curveX, curveY);
      previousX = curveX;
      previousY = curveY;
    }
  }
  graphics.generateTexture('cloud-lines', GAME_WIDTH, 190);
  graphics.clear();

  graphics.fillStyle(0xfff07a, 1);
  graphics.fillRoundedRect(0, 0, 22, 7, 3);
  graphics.fillStyle(0xffffff, 0.65);
  graphics.fillRect(3, 2, 9, 2);
  graphics.generateTexture('player-bullet', 22, 7);
  graphics.clear();

  graphics.fillStyle(0xffb02e, 1);
  graphics.fillCircle(16, 16, 16);
  graphics.fillStyle(0x4a2307, 1);
  graphics.fillCircle(10, 16, 7);
  graphics.fillStyle(0xfff6a3, 1);
  graphics.fillCircle(22, 16, 6);
  graphics.generateTexture('player-bomb', 32, 32);
  graphics.clear();

  graphics.fillStyle(0xff4d4d, 1);
  graphics.fillRoundedRect(0, 0, 18, 6, 3);
  graphics.generateTexture('enemy-bullet', 18, 6);
  graphics.clear();

  graphics.fillStyle(0x8df7ff, 1);
  graphics.fillRoundedRect(0, 0, 44, 5, 2);
  graphics.fillStyle(0xffffff, 0.85);
  graphics.fillRect(8, 1, 24, 2);
  graphics.generateTexture('enemy-laser', 44, 5);
  graphics.clear();

  graphics.fillStyle(0x262c38, 1);
  graphics.fillCircle(12, 12, 12);
  graphics.fillStyle(0xffc857, 1);
  graphics.fillCircle(8, 8, 4);
  graphics.generateTexture('enemy-bomb', 24, 24);
  graphics.clear();

  graphics.fillStyle(0xf06a2f, 1);
  graphics.fillCircle(24, 24, 24);
  graphics.fillStyle(0xffd447, 0.9);
  graphics.fillCircle(18, 18, 12);
  graphics.generateTexture('fire-puff', 48, 48);
  graphics.clear();

  graphics.fillStyle(0x8a95a3, 0.72);
  graphics.fillCircle(26, 26, 26);
  graphics.fillStyle(0x4a5565, 0.45);
  graphics.fillCircle(18, 20, 12);
  graphics.generateTexture('smoke-puff', 52, 52);
  graphics.destroy();
}

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  backgroundColor: '#10213b',
  physics: {
    default: 'arcade',
    arcade: {
      debug: false
    }
  },
  scene: [BootScene, HomeScene, GameScene, EndScene]
};

new Phaser.Game(config);
