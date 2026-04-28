import type {TaskStep} from '../types';

export interface ValidationError {
  path: string;
  message: string;
}

const STEP_REQUIRED_FIELDS: Record<string, string[]> = {
  click: ['id', 'type', 'x', 'y'],
  swipe: ['id', 'type', 'startX', 'startY', 'endX', 'endY'],
  longPress: ['id', 'type', 'x', 'y', 'duration'],
};

export function validateTask(json: string): ValidationError[] {
  const errors: ValidationError[] = [];

  try {
    const task = JSON.parse(json);

    if (!task.taskId) {
      errors.push({path: 'taskId', message: 'Missing taskId'});
    }

    if (!task.name) {
      errors.push({path: 'name', message: 'Missing name'});
    }

    if (!Array.isArray(task.steps)) {
      errors.push({path: 'steps', message: 'steps must be an array'});
      return errors;
    }

    task.steps.forEach((step: TaskStep, index: number) => {
      const requiredFields = STEP_REQUIRED_FIELDS[step.type];
      if (!requiredFields) {
        errors.push({
          path: `steps[${index}].type`,
          message: `Invalid step type: ${step.type}`,
        });
        return;
      }

      requiredFields.forEach(field => {
        if (step[field as keyof TaskStep] === undefined) {
          errors.push({
            path: `steps[${index}].${field}`,
            message: `Missing required field: ${field}`,
          });
        }
      });

      if (
        step.x !== undefined &&
        (step.x < 0 || step.x > 1)
      ) {
        errors.push({
          path: `steps[${index}].x`,
          message: 'x must be between 0 and 1',
        });
      }

      if (
        step.y !== undefined &&
        (step.y < 0 || step.y > 1)
      ) {
        errors.push({
          path: `steps[${index}].y`,
          message: 'y must be between 0 and 1',
        });
      }
    });
  } catch (e) {
    errors.push({path: '', message: `Invalid JSON: ${e}`});
  }

  return errors;
}

export function formatJson(json: string): string {
  try {
    return JSON.stringify(JSON.parse(json), null, 2);
  } catch {
    return json;
  }
}
