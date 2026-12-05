// src/components/PortfolioInput.tsx
import React, { useState } from "react";
import { PortfolioInputProps } from "../interfaces";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { QnSelect } from "../qn-kit/react";

const PortfolioInput: React.FC<PortfolioInputProps> = ({
  onAddHolding,
  assets,
  holdings,
  onUpdateHolding,
  onRemoveHolding,
}) => {
  const [asset, setAsset] = useState("");
  const [amount, setAmount] = useState<number | string>("");
  const [isEditing, setIsEditing] = useState<number | null>(null);

  const handleAddHolding = () => {
    if (asset && amount) {
      onAddHolding(asset, Number(amount));
      setAsset("");
      setAmount("");
    }
  };

  const handleUpdateHolding = (index: number) => {
    if (amount) {
      onUpdateHolding(index, Number(amount));
      setAsset("");
      setAmount("");
      setIsEditing(null);
    }
  };

  const handleRemoveHolding = (index: number) => {
    console.log("index", index);
    onRemoveHolding(index);
    setAsset("");
    setAmount("");
    setIsEditing(null);
  };

  const availableAssets = assets.filter(
    (asset) => !holdings.some((holding) => holding.asset === asset.asset_id)
  );

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="qn-card qn-card--app">
        <div className="qn-card__header">
          <h2 className="qn-card__title">
            {isEditing === null ? "Add a holding" : "Update a holding"}
          </h2>
          <p className="qn-card__description">
            Assets from <code className="qn-mono">v1/getAssets</code>
          </p>
        </div>
        <div className="qn-card__content qn-stack qn-stack--sm">
          <QnSelect
            label="Asset"
            value={asset}
            onChange={(e) => setAsset(e.target.value)}
            disabled={isEditing !== null}
          >
            <option value="">Select asset</option>
            {/* While editing, the select shows the held asset, which is no longer in availableAssets. */}
            {isEditing !== null && asset ? <option value={asset}>{asset}</option> : null}
            {availableAssets.map((asset) => (
              <option key={asset.asset_id} value={asset.asset_id}>
                {asset.name} - ({asset.asset_id})
              </option>
            ))}
          </QnSelect>
          <div className="qn-field">
            <label className="qn-field__label" htmlFor="holding-amount">
              Amount
            </label>
            <input
              id="holding-amount"
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="qn-input qn-input--sm qn-mono"
            />
          </div>
          {isEditing === null ? (
            <button
              type="button"
              onClick={handleAddHolding}
              className="qn-btn qn-btn--default qn-btn--size-sm"
            >
              Add holding
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleUpdateHolding(isEditing)}
              className="qn-btn qn-btn--default qn-btn--size-sm"
            >
              Update holding
            </button>
          )}
        </div>
      </section>
      <section className="qn-card qn-card--app">
        <div className="qn-card__header">
          <h2 className="qn-card__title">Your portfolio</h2>
          <p className="qn-card__description">Saved in this browser</p>
        </div>
        <div className="qn-card__content">
          {holdings.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nothing here yet. Add a holding to start.
            </p>
          ) : (
            <table className="qn-table qn-table--dense">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th className="is-numeric">Amount</th>
                  <th className="is-numeric">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((holding, index) => (
                  <tr key={index}>
                    <td className="qn-mono">{holding.asset}</td>
                    <td className="is-numeric qn-mono">{holding.amount}</td>
                    <td className="is-numeric">
                      <span className="inline-flex gap-1">
                        <button
                          type="button"
                          className="qn-btn qn-btn--ghost qn-btn--size-xs qn-btn--size-icon"
                          aria-label={`Edit ${holding.asset}`}
                          onClick={() => {
                            setIsEditing(index);
                            setAsset(holding.asset);
                            setAmount(holding.amount);
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </button>
                        <button
                          type="button"
                          className="qn-btn qn-btn--ghost qn-btn--size-xs qn-btn--size-icon"
                          aria-label={`Remove ${holding.asset}`}
                          onClick={() => handleRemoveHolding(index)}
                        >
                          <DeleteIcon fontSize="small" />
                        </button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};

export default PortfolioInput;
