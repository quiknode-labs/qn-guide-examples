// src/components/ReportForm.tsx
import React, { useState } from "react";
import { viem } from "@quicknode/sdk";

interface ReportFormProps {
  onSubmit: (
    address: string,
    startDate: string,
    endDate: string,
    timezone: string
  ) => void;
  isLoading: boolean;
}

const EXAMPLE_ADDRESS = "0x983110309620D911731Ac0932219af06091b6744";

const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, isLoading }) => {
  const [address, setAddress] = useState("");
  const [isValidAddress, setIsValidAddress] = useState(false);
  const [startDate, setStartDate] = useState(
    () => new Date().toISOString().split("T")[0]
  ); // default to today's date
  const [endDate, setEndDate] = useState(
    () => new Date().toISOString().split("T")[0]
  ); // default to today's date
  const [timezone, setTimezone] = useState("UTC");

  const updateAddress = (inputAddress: string) => {
    setAddress(inputAddress);
    setIsValidAddress(viem.isAddress(inputAddress));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || startDate > endDate) return;
    onSubmit(address, startDate, endDate, timezone);
  };

  /* eslint-disable  @typescript-eslint/no-explicit-any */
  const timezones = (Intl as any).supportedValuesOf("timeZone") as string[];
  if (!timezones.includes("UTC")) {
    timezones.unshift("UTC");
  }

  const showAddressError = !isValidAddress && address !== "";

  return (
    <section className="qn-card qn-card--app">
      <div className="qn-card__header">
        <h2 className="qn-card__title">Report settings</h2>
        <p className="qn-card__description">
          The address's latest 1,000 transactions come from{" "}
          <code className="qn-mono">bb_getAddress</code> (Blockbook add-on), then
          the app keeps the ones between your dates.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="qn-card__content qn-stack qn-stack--sm">
        <div className="qn-field">
          <label htmlFor="address" className="qn-field__label">
            Ethereum address
          </label>
          <input
            type="text"
            id="address"
            name="address"
            value={address}
            onChange={(e) => updateAddress(e.target.value)}
            className="qn-input qn-input--sm qn-mono"
            placeholder="0x…"
            spellCheck={false}
            autoComplete="off"
            aria-invalid={showAddressError}
            aria-describedby="address-hint"
            required
          />
          {showAddressError ? (
            <span id="address-hint" className="qn-field__error">
              This is not a valid Ethereum address.
            </span>
          ) : (
            <span id="address-hint" className="qn-field__hint">
              Paste any address, or{" "}
              <button
                type="button"
                className="qn-link qn-link--inline"
                onClick={() => updateAddress(EXAMPLE_ADDRESS)}
              >
                try an example
              </button>
              .
            </span>
          )}
        </div>
        <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)_auto]">
          <div className="qn-field">
            <label htmlFor="startDate" className="qn-field__label">
              Start date
            </label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="qn-input qn-input--sm"
              required
            />
          </div>
          <div className="qn-field">
            <label htmlFor="endDate" className="qn-field__label">
              End date
            </label>
            <input
              type="date"
              id="endDate"
              name="endDate"
              min={startDate}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="qn-input qn-input--sm"
              required
            />
          </div>
          <div className="qn-field">
            <label htmlFor="timezone" className="qn-field__label">
              Timezone
            </label>
            <span className="qn-select qn-select--sm">
              <select
                id="timezone"
                name="timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="qn-input"
              >
                {timezones.map((timezones) => (
                  <option key={timezones} value={timezones}>
                    {timezones}
                  </option>
                ))}
              </select>
              <svg
                className="qn-select__icon"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </div>
          <button
            type="submit"
            disabled={!isValidAddress || isLoading}
            className="qn-btn qn-btn--default qn-btn--size-sm min-w-[148px]"
          >
            {isLoading ? "Generating…" : "Generate report"}
          </button>
        </div>
      </form>
    </section>
  );
};

export default ReportForm;
