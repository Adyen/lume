import Vue from 'vue';
import '@/styles/font.scss';
import '@/styles/main.scss';

const passthroughTransition = {
    functional: true,
    render(_h: unknown, { children }: { children?: Array<unknown> }) {
        return children;
    },
};

Vue.component('transition', passthroughTransition);
Vue.component('transition-group', passthroughTransition);
