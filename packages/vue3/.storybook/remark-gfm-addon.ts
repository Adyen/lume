const importDynamic = new Function('modulePath', 'return import(modulePath)');

export const mdxLoaderOptions = async (config: { mdxCompileOptions: { remarkPlugins?: Array<unknown> } }) => {
    const { default: remarkGfm } = await importDynamic('remark-gfm');
    return {
        ...config,
        mdxCompileOptions: {
            ...config.mdxCompileOptions,
            remarkPlugins: [...(config.mdxCompileOptions.remarkPlugins || []), remarkGfm],
        },
    };
};
