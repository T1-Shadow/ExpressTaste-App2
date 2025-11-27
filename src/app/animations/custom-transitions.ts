import { AnimationController, Animation } from '@ionic/angular';

export const customPageTransition = (baseEl: HTMLElement, opts?: any): Animation => {
  const animationCtrl = new AnimationController();
  
  if (!opts.enteringEl || !opts.leavingEl) {
    return animationCtrl.create();
  }

  const enteringEl = opts.enteringEl;
  const leavingEl = opts.leavingEl;

  const rootTransition = animationCtrl
    .create()
    .addElement(enteringEl)
    .duration(500) // Duración de la transición
    .easing('cubic-bezier(0.36,0.66,0.04,1)') // Tipo de transición
    .beforeAddClass('ion-page-invisible')
    .keyframes([
      { offset: 0, opacity: '0' },
      { offset: 1, opacity: '1' }
    ]);

  if (leavingEl) {
    const leaveAnimation = animationCtrl
      .create()
      .addElement(leavingEl)
      .duration(500) // Duración de la transición
      .easing('cubic-bezier(0.36,0.66,0.04,1)') // Tipo de transición
      .keyframes([
        { offset: 0, opacity: '1' },
        { offset: 1, opacity: '0' }
      ]);

    rootTransition.addAnimation(leaveAnimation);
  }

  return rootTransition;
};
