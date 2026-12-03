interface ContentRect {
    width: number;
    height: number;
}

const defaultContentRect: ContentRect = { width: 123, height: 234 };

class ResizeObserver {
    private el = null;
    private static spyFn = null;
    private static contentRect = null;
    readonly decoratedCallback = null;

    constructor(private callback) {
        this.decoratedCallback = () => this.callback([{ contentRect: ResizeObserver.contentRect }]);
    }

    public static get spy() {
        return this.spyFn;
    }
    public static set spy(spy) {
        this.spyFn = spy;
    }
    public static get newContentRect() {
        return this.contentRect;
    }
    public static set newContentRect(newContentRect) {
        this.contentRect = newContentRect;
    }

    public observe(el) {
        this.el?.removeEventListener('resize', this.decoratedCallback);
        this.el = el;
        this.el.addEventListener('resize', this.decoratedCallback);
        ResizeObserver.spyFn('observe');
    }

    public unobserve() {
        this.el.removeEventListener('resize', this.decoratedCallback);
        ResizeObserver.spyFn('unobserve');
    }

    public disconnect() {
        // Do nothing
    }
}

export const useCustomBoundingRectClient = () => {
    let getBoundingRectClient = null;

    beforeAll(() => {
        const response = {
            width: 1,
            height: 1,
            bottom: 1,
            left: 1,
            right: 1,
            top: 1,
            x: 1,
            y: 1,
        };

        getBoundingRectClient = Element.prototype.getBoundingClientRect;
        Element.prototype.getBoundingClientRect = () => ({
            ...response,
            toJSON: () => response,
        });
    });

    afterAll(() => {
        Element.prototype.getBoundingClientRect = getBoundingRectClient;
    });
};

export const useCustomResizeObserver = (newContentRect: ContentRect = defaultContentRect) => {
    // Note that we have to keep the behaviour of the class clean and compliant with the real ResizeObserver.
    // For that reason, if we still want to register a spy for the events, we'll have to sneak it in by having it
    // be a static property on the class itself rather than on its instance.

    let oldResizeObserver = null;
    ResizeObserver.spy = vi.fn();
    ResizeObserver.newContentRect = newContentRect;

    beforeAll(() => {
        oldResizeObserver = window.ResizeObserver;
        window.ResizeObserver = ResizeObserver;
    });

    afterAll(() => {
        window.ResizeObserver = oldResizeObserver;
    });

    return ResizeObserver.spy;
};
