import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import gsap from 'gsap';
import { Tile } from '../models/tile.model';
import { SoundManager } from '../audio/sound-manager';
import { CameraController } from './camera-controller';

export class EffectsManager {
  public rootContainer: Container;

  constructor() {
    this.rootContainer = new Container();
    this.rootContainer.label = 'effects-overlay';
  }

  // ==============================================================
  // 1. 🐎 HORSE: Wild Stallion Gallop Animation
  // ==============================================================
  public async animateHorse(
    pawnContainer: Container,
    startTile: Tile,
    targetTile: Tile,
    soundManager: SoundManager,
    isFast: boolean
  ): Promise<void> {
    soundManager.playHorseSound();

    // 1. Activation shockwave at startTile
    const shockwave = new Graphics();
    shockwave.circle(startTile.worldX, startTile.worldY, 15);
    shockwave.stroke({ width: 4, color: 0xf59e0b, alpha: 0.9 });
    this.rootContainer.addChild(shockwave);

    gsap.to(shockwave.scale, {
      x: 3.5,
      y: 3.5,
      duration: 0.45,
      ease: 'power1.out'
    });
    gsap.to(shockwave, {
      alpha: 0,
      duration: 0.45,
      onComplete: () => this.rootContainer.removeChild(shockwave)
    });

    // 2. Golden Stallion mount graphic attached to pawn
    const horseSprite = new Graphics();
    // Stallion body & mane in glowing gold
    horseSprite.poly([-18, 8, -6, -8, 8, -6, 20, 8, 14, 18, -12, 18]);
    horseSprite.fill({ color: 0xf59e0b, alpha: 0.95 });
    horseSprite.circle(18, 0, 7); // head
    horseSprite.fill({ color: 0xd97706 });
    horseSprite.stroke({ width: 2, color: 0xfef08a });
    pawnContainer.addChild(horseSprite);

    // 3. Galloping motion along trajectory with rhythmic gallop bobbing
    const duration = isFast ? 0.9 : 1.7;
    const distanceX = targetTile.worldX - startTile.worldX;
    const distanceY = targetTile.worldY - startTile.worldY;

    // Rhythmic gallop bounce
    const gallopBounce = gsap.to(pawnContainer.position, {
      y: `+=${-16}`,
      duration: 0.14,
      yoyo: true,
      repeat: Math.floor(duration / 0.28) * 2,
      ease: 'sine.out'
    });

    // Golden dust particles along path
    const particleInterval = window.setInterval(() => {
      const p = new Graphics();
      p.circle(pawnContainer.x + (Math.random() * 12 - 6), pawnContainer.y + 14, 4);
      p.fill({ color: 0xfef08a, alpha: 0.8 });
      this.rootContainer.addChild(p);
      gsap.to(p, {
        alpha: 0,
        y: p.y - 12,
        duration: 0.35,
        onComplete: () => this.rootContainer.removeChild(p)
      });
    }, 60);

    // Primary travel tween
    await new Promise<void>(resolve => {
      gsap.to(pawnContainer.position, {
        x: targetTile.worldX,
        y: targetTile.worldY,
        duration,
        ease: 'power2.inOut',
        onComplete: () => {
          clearInterval(particleInterval);
          gallopBounce.kill();
          pawnContainer.removeChild(horseSprite);
          soundManager.playArrivalChime(true);
          // Landing stomp
          gsap.fromTo(pawnContainer.scale, { y: 0.75, x: 1.25 }, { y: 1, x: 1, duration: 0.3, ease: 'bounce.out' });
          resolve();
        }
      });
    });
  }

  // ==============================================================
  // 2. 🚲 BICYCLE: Trail Cycle Sprint
  // ==============================================================
  public async animateBicycle(
    pawnContainer: Container,
    startTile: Tile,
    targetTile: Tile,
    soundManager: SoundManager,
    isFast: boolean
  ): Promise<void> {
    soundManager.playBicycleSound();

    // 1. Dual blue speed rings at start
    const ring = new Graphics();
    ring.circle(startTile.worldX, startTile.worldY, 12);
    ring.stroke({ width: 3, color: 0x06b6d4, alpha: 0.9 });
    this.rootContainer.addChild(ring);
    gsap.to(ring.scale, { x: 3, y: 3, duration: 0.4, ease: 'power1.out' });
    gsap.to(ring, { alpha: 0, duration: 0.4, onComplete: () => this.rootContainer.removeChild(ring) });

    // 2. Bicycle wheels graphic under pawn
    const bike = new Graphics();
    bike.circle(-14, 14, 6); // back wheel
    bike.stroke({ width: 2, color: 0x0284c7 });
    bike.circle(14, 14, 6); // front wheel
    bike.stroke({ width: 2, color: 0x0284c7 });
    bike.poly([-14, 14, 0, 4, 14, 14, 4, 4, -4, 14]); // frame
    bike.stroke({ width: 2.5, color: 0x38bdf8 });
    pawnContainer.addChild(bike);

    const duration = isFast ? 0.8 : 1.5;

    // Subtle cycling tilt
    gsap.to(pawnContainer, {
      rotation: 0.12,
      duration: 0.18,
      yoyo: true,
      repeat: Math.floor(duration / 0.36) * 2,
      ease: 'sine.inOut'
    });

    // Wind lines
    const windTimer = window.setInterval(() => {
      const line = new Graphics();
      line.moveTo(pawnContainer.x - 18, pawnContainer.y + (Math.random() * 10 - 5));
      line.lineTo(pawnContainer.x - 34, pawnContainer.y + (Math.random() * 10 - 5));
      line.stroke({ width: 2, color: 0xa5f3fc, alpha: 0.75 });
      this.rootContainer.addChild(line);
      gsap.to(line, {
        alpha: 0,
        x: line.x - 20,
        duration: 0.25,
        onComplete: () => this.rootContainer.removeChild(line)
      });
    }, 70);

    await new Promise<void>(resolve => {
      gsap.to(pawnContainer.position, {
        x: targetTile.worldX,
        y: targetTile.worldY,
        duration,
        ease: 'power1.inOut',
        onComplete: () => {
          clearInterval(windTimer);
          pawnContainer.rotation = 0;
          pawnContainer.removeChild(bike);
          soundManager.playArrivalChime(true);
          gsap.fromTo(pawnContainer.scale, { y: 0.85, x: 1.15 }, { y: 1, x: 1, duration: 0.25, ease: 'back.out(2)' });
          resolve();
        }
      });
    });
  }

  // ==============================================================
  // 3. ✈️ AEROPLANE: High-Altitude Canopy Flight
  // ==============================================================
  public async animateAeroplane(
    pawnContainer: Container,
    startTile: Tile,
    targetTile: Tile,
    soundManager: SoundManager,
    isFast: boolean
  ): Promise<void> {
    soundManager.playAeroplaneSound();

    // 1. Airplane graphic attached to pawn
    const plane = new Graphics();
    // Wings & fuselage
    plane.roundRect(-24, -4, 48, 8, 4);
    plane.fill({ color: 0xffffff });
    plane.stroke({ width: 1.5, color: 0x0284c7 });
    plane.poly([-4, -18, 4, -18, 6, 16, -6, 16]); // fuselage
    plane.fill({ color: 0x38bdf8 });
    plane.stroke({ width: 1.5, color: 0x0369a1 });
    // Tail fin
    plane.poly([-2, 16, 2, 16, 0, 24]);
    plane.fill({ color: 0xe0f2fe });
    pawnContainer.addChild(plane);

    // Plane Shadow cast onto board
    const groundShadow = new Graphics();
    groundShadow.ellipse(0, 0, 22, 10);
    groundShadow.fill({ color: 0x000000, alpha: 0.3 });
    groundShadow.position.set(startTile.worldX, startTile.worldY + 12);
    this.rootContainer.addChild(groundShadow);

    const duration = isFast ? 1.4 : 2.5;

    // Soar up: scale up pawn to simulate altitude!
    gsap.to(pawnContainer.scale, {
      x: 1.75,
      y: 1.75,
      duration: duration * 0.35,
      ease: 'power2.out'
    });

    // Cloud puff generator
    const cloudTimer = window.setInterval(() => {
      const cloud = new Graphics();
      cloud.circle(pawnContainer.x - 20, pawnContainer.y + (Math.random() * 16 - 8), 10 + Math.random() * 8);
      cloud.fill({ color: 0xffffff, alpha: 0.65 });
      this.rootContainer.addChild(cloud);
      gsap.to(cloud, {
        scale: 1.8,
        alpha: 0,
        duration: 0.5,
        onComplete: () => this.rootContainer.removeChild(cloud)
      });
    }, 110);

    // Shadow tracks on ground
    gsap.to(groundShadow.position, {
      x: targetTile.worldX,
      y: targetTile.worldY + 12,
      duration,
      ease: 'power2.inOut'
    });

    // Flight path with curved trajectory
    await new Promise<void>(resolve => {
      gsap.to(pawnContainer.position, {
        x: targetTile.worldX,
        y: targetTile.worldY - 30, // in flight height
        duration: duration * 0.75,
        ease: 'power2.inOut',
        onComplete: () => {
          // Descent landing
          gsap.to(pawnContainer.position, {
            y: targetTile.worldY,
            duration: duration * 0.25,
            ease: 'bounce.out'
          });
          gsap.to(pawnContainer.scale, {
            x: 1,
            y: 1,
            duration: duration * 0.25,
            onComplete: () => {
              clearInterval(cloudTimer);
              this.rootContainer.removeChild(groundShadow);
              pawnContainer.removeChild(plane);
              soundManager.playArrivalChime(true);
              resolve();
            }
          });
        }
      });
    });
  }

  // ==============================================================
  // 4. 🌀 TELEPORTATION: Mystic Portal Warp
  // ==============================================================
  public async animateTeleport(
    pawnContainer: Container,
    startTile: Tile,
    targetTile: Tile,
    soundManager: SoundManager,
    cameraController: CameraController | null,
    isFast: boolean
  ): Promise<void> {
    soundManager.playTeleportSound();

    // 1. Departure Portal at startTile
    const startPortal = new Graphics();
    startPortal.ellipse(startTile.worldX, startTile.worldY, 24, 12);
    startPortal.fill({ color: 0x8b5cf6, alpha: 0.8 });
    startPortal.stroke({ width: 4, color: 0xc084fc });
    this.rootContainer.addChild(startPortal);

    // Spin start portal
    gsap.to(startPortal.scale, { x: 1.8, y: 1.8, duration: 0.5, yoyo: true, repeat: 1 });

    // Pawn spins and shrinks to 0 (dematerialize!)
    await new Promise<void>(resolve => {
      gsap.to(pawnContainer, {
        rotation: Math.PI * 6,
        duration: 0.55,
        ease: 'power2.in'
      });
      gsap.to(pawnContainer.scale, {
        x: 0.05,
        y: 1.8,
        duration: 0.4,
        ease: 'power2.in',
        onComplete: () => {
          gsap.to(pawnContainer.scale, {
            x: 0,
            y: 0,
            duration: 0.15,
            onComplete: () => {
              this.rootContainer.removeChild(startPortal);
              resolve();
            }
          });
        }
      });
    });

    // 2. Camera shifts to destination tile
    if (cameraController) {
      cameraController.focusOnWorldPoint(targetTile.worldX, targetTile.worldY, 1.35, true);
      await new Promise(r => setTimeout(r, isFast ? 150 : 350));
    }

    // 3. Arrival Portal at targetTile
    const destPortal = new Graphics();
    destPortal.ellipse(targetTile.worldX, targetTile.worldY, 28, 14);
    destPortal.fill({ color: 0xa855f7, alpha: 0.85 });
    destPortal.stroke({ width: 4, color: 0xf3e8ff });
    this.rootContainer.addChild(destPortal);

    pawnContainer.position.set(targetTile.worldX, targetTile.worldY);
    pawnContainer.rotation = 0;

    // Pawn materializes from destination portal
    await new Promise<void>(resolve => {
      gsap.fromTo(pawnContainer.scale,
        { x: 0, y: 0 },
        {
          x: 1,
          y: 1,
          duration: 0.45,
          ease: 'back.out(2.5)',
          onComplete: () => {
            gsap.to(destPortal, {
              alpha: 0,
              duration: 0.35,
              onComplete: () => this.rootContainer.removeChild(destPortal)
            });
            soundManager.playArrivalChime(true);
            resolve();
          }
        }
      );
    });
  }

  // ==============================================================
  // 5. 🪤 TRAP: Spike Trap Snapping & High Catapult Recoil
  // ==============================================================
  public async animateTrap(
    pawnContainer: Container,
    startTile: Tile,
    targetTile: Tile,
    soundManager: SoundManager,
    isFast: boolean
  ): Promise<void> {
    soundManager.playTrapSound();

    // 1. Iron Bear Trap Jaws clamping shut on startTile
    const trapJaws = new Graphics();
    trapJaws.circle(startTile.worldX, startTile.worldY, 20);
    trapJaws.stroke({ width: 5, color: 0xef4444 });
    // Spikes
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const sx = startTile.worldX + Math.cos(angle) * 12;
      const sy = startTile.worldY + Math.sin(angle) * 12;
      const ex = startTile.worldX + Math.cos(angle) * 26;
      const ey = startTile.worldY + Math.sin(angle) * 26;
      trapJaws.moveTo(sx, sy);
      trapJaws.lineTo(ex, ey);
    }
    trapJaws.stroke({ width: 3, color: 0xdc2626 });
    this.rootContainer.addChild(trapJaws);

    // Trap snaps shut instantly
    gsap.fromTo(trapJaws.scale, { x: 1.5, y: 1.5 }, { x: 0.6, y: 0.6, duration: 0.15, ease: 'power4.in' });

    // Exclamation marks !!!
    const exclamStyle = new TextStyle({
      fontFamily: 'Outfit, sans-serif',
      fontSize: 22,
      fontWeight: '900',
      fill: 0xff0000
    });
    const exclam = new Text({ text: '!!!', style: exclamStyle });
    exclam.anchor.set(0.5);
    exclam.position.set(startTile.worldX, startTile.worldY - 26);
    this.rootContainer.addChild(exclam);

    gsap.to(exclam, { y: exclam.y - 20, alpha: 0, duration: 0.5, onComplete: () => this.rootContainer.removeChild(exclam) });

    const duration = isFast ? 0.9 : 1.6;

    // 2. Pawn catapults backwards into the air with spinning tumble
    await new Promise<void>(resolve => {
      // Rotation spin
      gsap.to(pawnContainer, {
        rotation: -Math.PI * 4,
        duration,
        ease: 'power1.out'
      });

      // Arching high trajectory
      const midY = Math.min(startTile.worldY, targetTile.worldY) - 60;
      gsap.to(pawnContainer.position, {
        x: targetTile.worldX,
        duration,
        ease: 'power1.inOut'
      });
      gsap.to(pawnContainer.position, {
        y: midY,
        duration: duration * 0.45,
        ease: 'power2.out',
        onComplete: () => {
          gsap.to(pawnContainer.position, {
            y: targetTile.worldY,
            duration: duration * 0.55,
            ease: 'bounce.out',
            onComplete: () => {
              pawnContainer.rotation = 0;
              this.rootContainer.removeChild(trapJaws);
              soundManager.playArrivalChime(false);
              resolve();
            }
          });
        }
      });
    });
  }

  // ==============================================================
  // 6. 🏜️ QUICKSAND: Mud Vortex Sink & Underground Slide
  // ==============================================================
  public async animateQuicksand(
    pawnContainer: Container,
    startTile: Tile,
    targetTile: Tile,
    soundManager: SoundManager,
    isFast: boolean
  ): Promise<void> {
    soundManager.playQuicksandSound();

    // 1. Swirling Sand Vortex on startTile
    const vortex = new Graphics();
    vortex.circle(startTile.worldX, startTile.worldY, 22);
    vortex.fill({ color: 0x78350f, alpha: 0.85 });
    vortex.stroke({ width: 3, color: 0xd97706 });
    this.rootContainer.addChild(vortex);

    gsap.to(vortex, { rotation: Math.PI * 4, duration: 0.9 });

    // Pawn sinks down into sand
    await new Promise<void>(resolve => {
      gsap.to(pawnContainer.position, {
        y: startTile.worldY + 12,
        duration: 0.65,
        ease: 'power1.in'
      });
      gsap.to(pawnContainer.scale, {
        x: 0.35,
        y: 0.35,
        duration: 0.65,
        ease: 'power1.in',
        onComplete: () => {
          pawnContainer.alpha = 0;
          this.rootContainer.removeChild(vortex);
          resolve();
        }
      });
    });

    // 2. Underground mud trail moving backward
    const mudTrail = new Graphics();
    mudTrail.moveTo(startTile.worldX, startTile.worldY);
    mudTrail.lineTo(targetTile.worldX, targetTile.worldY);
    mudTrail.stroke({ width: 8, color: 0x92400e, alpha: 0.6 });
    this.rootContainer.addChild(mudTrail);

    await new Promise(r => setTimeout(r, isFast ? 250 : 500));
    this.rootContainer.removeChild(mudTrail);

    // 3. Pawn pops up out of mud at targetTile
    pawnContainer.position.set(targetTile.worldX, targetTile.worldY + 10);
    pawnContainer.alpha = 1;

    // Mud splash ring
    const splash = new Graphics();
    splash.circle(targetTile.worldX, targetTile.worldY, 18);
    splash.fill({ color: 0xb45309, alpha: 0.8 });
    this.rootContainer.addChild(splash);
    gsap.to(splash.scale, { x: 2, y: 2, duration: 0.4 });
    gsap.to(splash, { alpha: 0, duration: 0.4, onComplete: () => this.rootContainer.removeChild(splash) });

    await new Promise<void>(resolve => {
      gsap.to(pawnContainer.position, {
        y: targetTile.worldY,
        duration: 0.4,
        ease: 'back.out(2)'
      });
      gsap.to(pawnContainer.scale, {
        x: 1,
        y: 1,
        duration: 0.4,
        ease: 'back.out(2)',
        onComplete: () => {
          soundManager.playArrivalChime(false);
          resolve();
        }
      });
    });
  }

  // ==============================================================
  // 7. 🌉 BROKEN BRIDGE: Splinter Snap & River Gorge Tumble
  // ==============================================================
  public async animateBrokenBridge(
    pawnContainer: Container,
    startTile: Tile,
    targetTile: Tile,
    soundManager: SoundManager,
    isFast: boolean
  ): Promise<void> {
    soundManager.playBridgeSound();

    // 1. Splintering wooden planks at startTile
    const splinters: Graphics[] = [];
    for (let i = 0; i < 6; i++) {
      const plank = new Graphics();
      plank.rect(-6, -2, 12, 4);
      plank.fill({ color: 0x78350f });
      plank.position.set(startTile.worldX + (Math.random() * 12 - 6), startTile.worldY);
      this.rootContainer.addChild(plank);
      splinters.push(plank);

      const angle = Math.random() * Math.PI * 2;
      gsap.to(plank.position, {
        x: plank.x + Math.cos(angle) * 35,
        y: plank.y + Math.sin(angle) * 35,
        duration: 0.45
      });
      gsap.to(plank, {
        rotation: 4,
        alpha: 0,
        duration: 0.45,
        onComplete: () => this.rootContainer.removeChild(plank)
      });
    }

    // 2. Pawn panic wobble and slide back
    const duration = isFast ? 0.9 : 1.6;

    // Panicky sideways shake
    gsap.to(pawnContainer, {
      rotation: -0.35,
      duration: 0.12,
      yoyo: true,
      repeat: Math.floor(duration / 0.24) * 2
    });

    // Water splash rings skipping along retreat path
    const splashTimer = window.setInterval(() => {
      const ring = new Graphics();
      ring.circle(pawnContainer.x, pawnContainer.y + 10, 8);
      ring.stroke({ width: 2, color: 0x60a5fa, alpha: 0.8 });
      this.rootContainer.addChild(ring);
      gsap.to(ring.scale, { x: 2.2, y: 2.2, duration: 0.3 });
      gsap.to(ring, { alpha: 0, duration: 0.3, onComplete: () => this.rootContainer.removeChild(ring) });
    }, 120);

    await new Promise<void>(resolve => {
      gsap.to(pawnContainer.position, {
        x: targetTile.worldX,
        y: targetTile.worldY,
        duration,
        ease: 'power2.inOut',
        onComplete: () => {
          clearInterval(splashTimer);
          pawnContainer.rotation = 0;
          soundManager.playArrivalChime(false);
          gsap.fromTo(pawnContainer.scale, { y: 0.8, x: 1.2 }, { y: 1, x: 1, duration: 0.3, ease: 'bounce.out' });
          resolve();
        }
      });
    });
  }

  // ==============================================================
  // 8. 💀 DANGER SKULL: Ancient Curse Skull Banishment (To Step 1!)
  // ==============================================================
  public async animateSkullCurse(
    pawnContainer: Container,
    startTile: Tile,
    targetTile: Tile,
    soundManager: SoundManager,
    cameraController: CameraController | null,
    isFast: boolean
  ): Promise<void> {
    soundManager.playSkullDanger();

    // 1. Dark Crimson/Purple Curse Aura over the Skull Tile
    const curseAura = new Graphics();
    curseAura.circle(startTile.worldX, startTile.worldY, 32);
    curseAura.fill({ color: 0x450a0a, alpha: 0.85 });
    curseAura.stroke({ width: 5, color: 0xdc2626 });
    this.rootContainer.addChild(curseAura);

    // Skull glowing red laser eyes
    const eyeGlow = new Graphics();
    eyeGlow.circle(startTile.worldX - 7, startTile.worldY - 8, 5);
    eyeGlow.circle(startTile.worldX + 7, startTile.worldY - 8, 5);
    eyeGlow.fill({ color: 0xff0000 });
    this.rootContainer.addChild(eyeGlow);

    // Screen shake
    if (cameraController) {
      cameraController.focusOnWorldPoint(startTile.worldX, startTile.worldY, 1.4, true);
    }

    // Pawn entrapped in dark fog & sucked in
    await new Promise<void>(resolve => {
      gsap.to(pawnContainer, {
        rotation: Math.PI * 8,
        duration: 0.8,
        ease: 'power3.in'
      });
      gsap.to(pawnContainer.scale, {
        x: 0,
        y: 0,
        duration: 0.8,
        ease: 'power3.in',
        onComplete: () => {
          this.rootContainer.removeChild(curseAura);
          this.rootContainer.removeChild(eyeGlow);
          resolve();
        }
      });
    });

    // 2. Dark flaming meteor comet streak shooting all the way to Step 1!
    const comet = new Graphics();
    comet.circle(0, 0, 16);
    comet.fill({ color: 0x991b1b, alpha: 0.9 });
    comet.stroke({ width: 3, color: 0xf87171 });
    comet.position.set(startTile.worldX, startTile.worldY);
    this.rootContainer.addChild(comet);

    const duration = isFast ? 1.2 : 2.2;

    // Comet trails back to Step 1 (targetTile)
    const trailTimer = window.setInterval(() => {
      const p = new Graphics();
      p.circle(comet.x, comet.y, 8);
      p.fill({ color: 0xef4444, alpha: 0.7 });
      this.rootContainer.addChild(p);
      gsap.to(p, {
        alpha: 0,
        scale: 0.2,
        duration: 0.4,
        onComplete: () => this.rootContainer.removeChild(p)
      });
    }, 40);

    // Camera smoothly pans all the way across to Step 1
    if (cameraController) {
      cameraController.focusOnWorldPoint(targetTile.worldX, targetTile.worldY, 1.25, true);
    }

    await new Promise<void>(resolve => {
      gsap.to(comet.position, {
        x: targetTile.worldX,
        y: targetTile.worldY,
        duration,
        ease: 'power2.inOut',
        onComplete: () => {
          clearInterval(trailTimer);
          this.rootContainer.removeChild(comet);

          // Dark explosion cloud at Step 1
          const smoke = new Graphics();
          smoke.circle(targetTile.worldX, targetTile.worldY, 30);
          smoke.fill({ color: 0x1f2937, alpha: 0.8 });
          this.rootContainer.addChild(smoke);
          gsap.to(smoke.scale, { x: 2.5, y: 2.5, duration: 0.5 });
          gsap.to(smoke, { alpha: 0, duration: 0.5, onComplete: () => this.rootContainer.removeChild(smoke) });

          // Pawn respawns at Step 1
          pawnContainer.position.set(targetTile.worldX, targetTile.worldY);
          pawnContainer.rotation = 0;
          gsap.fromTo(pawnContainer.scale,
            { x: 0, y: 0 },
            {
              x: 1,
              y: 1,
              duration: 0.5,
              ease: 'bounce.out',
              onComplete: () => {
                soundManager.playArrivalChime(false);
                resolve();
              }
            }
          );
        }
      });
    });
  }
}
