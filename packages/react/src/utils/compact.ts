export function compact<T extends Record<any, any>>(object: T) {
    const clone = Object.assign({}, object);
    for (const key in clone) {
        if (Object.prototype.hasOwnProperty.call(clone, key) && clone[key] === undefined) {
            delete clone[key];
        }
    }
    return clone;
}
