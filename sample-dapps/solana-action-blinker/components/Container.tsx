// A kit panel (qn-card--app): hairline border, radius 2, no shadow.
const Container: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <section className="qn-card qn-card--app w-full min-w-0">
            <div className="qn-stack">
                {children}
            </div>
        </section>
    );
};

export default Container;
