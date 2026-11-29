import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Collapse } from '../Collapse/Collapse';
import { Icon } from '../Icon/Icon';

export interface StepConfig {
  label: ReactNode;
  /** Text under the label. */
  description?: ReactNode;
  /** Shows "Optional" under the label. */
  optional?: boolean;
  /** Marks the step as failed. */
  error?: boolean;
  /** Force the completed state. By default every step before `activeStep` is completed. */
  completed?: boolean;
  /** Custom indicator content instead of the number. */
  icon?: ReactNode;
  /** Vertical orientation only: content revealed below the active step. */
  content?: ReactNode;
  disabled?: boolean;
}

export interface StepperProps extends HTMLAttributes<HTMLOListElement> {
  steps: StepConfig[];
  /** Zero-based index of the current step. */
  activeStep: number;
  orientation?: 'horizontal' | 'vertical';
  /** Makes steps clickable. */
  onStepClick?: (index: number) => void;
  /** In linear mode only completed steps and the active step are clickable. Default `true`. */
  linear?: boolean;
  /** Put labels under the indicators (horizontal only). */
  alternativeLabel?: boolean;
}

/** Shows progress through a sequence of steps. */
export const Stepper = forwardRef<HTMLOListElement, StepperProps>(function Stepper(
  { steps, activeStep, orientation = 'horizontal', onStepClick, linear = true, alternativeLabel, className, ...rest },
  ref,
) {
  return (
    <ol ref={ref} className={cx('tk-stepper', `tk-stepper--${orientation}`, alternativeLabel && orientation === 'horizontal' && 'tk-stepper--alt', className)} {...rest}>
      {steps.map((step, i) => {
        const completed = step.completed ?? i < activeStep;
        const active = i === activeStep;
        const clickable = !!onStepClick && !step.disabled && (!linear || completed || active);
        const state = step.error ? 'error' : active ? 'active' : completed ? 'completed' : 'upcoming';
        const indicator = (
          <span className="tk-step__indicator" aria-hidden="true">
            {step.error ? <Icon name="warning" size={16} /> : step.icon ? step.icon : completed && !active ? <Icon name="check" size={16} /> : i + 1}
          </span>
        );
        const labels = (
          <span className="tk-step__labels">
            <span className="tk-step__label">{step.label}</span>
            {step.optional ? <span className="tk-step__desc">Optional</span> : null}
            {step.description ? <span className="tk-step__desc">{step.description}</span> : null}
          </span>
        );
        const head = clickable ? (
          <button type="button" className="tk-step__head" onClick={() => onStepClick?.(i)} aria-current={active ? 'step' : undefined}>{indicator}{labels}</button>
        ) : (
          <div className="tk-step__head" aria-current={active ? 'step' : undefined}>{indicator}{labels}</div>
        );
        return (
          <li key={i} className={cx('tk-step', `tk-step--${state}`, i === steps.length - 1 && 'tk-step--last')}>
            {head}
            {orientation === 'vertical' ? (
              <div className="tk-step__body">
                <Collapse open={active && !!step.content}>
                  <div className="tk-step__content">{step.content}</div>
                </Collapse>
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
});
